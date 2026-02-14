from fastapi import FastAPI, UploadFile, File, Request, HTTPException
from fastapi.responses import StreamingResponse, FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import uuid
import os
import json
import traceback
from typing import List

from accupancy.occupancy_processor import process_occupancy_video
from accupancy.occupancy_counter_processor import process_occupancy_counter_total
from counter.counter_processor import process_counter_video

app = FastAPI()

# CORS для фронтенда
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Монтируем папку outputs как статическую для доступа к файлам
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")


def get_range(request: Request):
    """Извлекает диапазон байтов из заголовка Range"""
    range_header = request.headers.get("range")
    if range_header is None:
        return None, None
    bytes_range = range_header.replace("bytes=", "").split("-")
    start = int(bytes_range[0])
    end = int(bytes_range[1]) if bytes_range[1] else None
    return start, end


@app.get("/outputs/{filename}", name="stream_video")
async def stream_video(request: Request, filename: str):
    """Потоковая передача видео файлов"""
    path = os.path.join(OUTPUT_DIR, filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Файл не найден")

    # Проверяем расширение файла для определения типа контента
    if filename.endswith('.webm'):
        content_type = 'video/webm'
    elif filename.endswith('.mp4'):
        content_type = 'video/mp4'
    else:
        content_type = 'application/octet-stream'

    file_size = os.path.getsize(path)
    start, end = get_range(request)

    if start is not None:
        end = end or file_size - 1
        length = end - start + 1
        with open(path, "rb") as f:
            f.seek(start)
            chunk = f.read(length)

        headers = {
            "Content-Range": f"bytes {start}-{end}/{file_size}",
            "Accept-Ranges": "bytes",
            "Content-Length": str(length),
            "Content-Type": content_type,
        }

        return StreamingResponse(iter([chunk]), status_code=206, headers=headers)

    return StreamingResponse(open(path, "rb"), media_type=content_type)


@app.get("/api/json-files")
async def get_json_files():
    """Получение списка всех JSON файлов в папке outputs"""
    json_files = []
    try:
        for file in os.listdir(OUTPUT_DIR):
            if file.endswith(".json"):
                file_path = os.path.join(OUTPUT_DIR, file)
                json_files.append({
                    "name": file,
                    "path": f"/outputs/{file}",
                    "size": os.path.getsize(file_path),
                    "created": os.path.getctime(file_path)
                })
        # Сортируем по дате создания (новые сверху)
        json_files.sort(key=lambda x: x["created"], reverse=True)
        # Убираем поле created из ответа
        for file in json_files:
            file.pop("created", None)
        return {"files": json_files}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ошибка при получении списка файлов: {str(e)}")


@app.get("/api/json-data/{filename}")
async def get_json_data(filename: str):
    """Получение содержимого конкретного JSON файла"""
    if not filename.endswith(".json"):
        raise HTTPException(status_code=400, detail="Файл должен быть формата JSON")
    
    path = os.path.join(OUTPUT_DIR, filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Файл не найден")
    
    try:
        with open(path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return data
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Ошибка при чтении JSON файла")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ошибка сервера: {str(e)}")


@app.post("/process/occupancy")
async def process_occupancy_endpoint(request: Request, file: UploadFile = File(...)):
    """Обработка видео для мониторинга заполненности (ROI)"""
    # Проверяем расширение файла
    if not file.filename.lower().endswith(('.mp4', '.avi', '.mov', '.mkv', '.webm')):
        raise HTTPException(status_code=400, detail="Поддерживаются только видео файлы")
    
    input_filename = f"{uuid.uuid4()}_{file.filename}"
    input_path = os.path.join(UPLOAD_DIR, input_filename)

    try:
        with open(input_path, "wb") as f:
            content = await file.read()
            f.write(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ошибка сохранения файла: {str(e)}")

    output_filename = f"{uuid.uuid4()}_roi_video.webm"
    output_path = os.path.join(OUTPUT_DIR, output_filename)

    try:
        # Обработка видео
        process_occupancy_video(
            input_path=input_path,
            output_path=output_path,
            model_path="models/yolo11l.pt",
            fourcc='VP80'
        )
    except Exception as e:
        # Удаляем временные файлы в случае ошибки
        if os.path.exists(input_path):
            os.remove(input_path)
        raise HTTPException(status_code=500, detail=f"Ошибка обработки видео: {str(e)}")

    # Возвращаем полный URL для стриминга
    full_url = request.url_for("stream_video", filename=output_filename)
    return {"video_url": str(full_url)}


@app.post("/process/counter")
async def process_counter_endpoint(file: UploadFile = File(...)):
    """Обработка видео для подсчета людей"""
    if not file.filename.lower().endswith(('.mp4', '.avi', '.mov', '.mkv', '.webm')):
        raise HTTPException(status_code=400, detail="Поддерживаются только видео файлы")
    
    input_filename = f"{uuid.uuid4()}_{file.filename}"
    input_path = os.path.join(UPLOAD_DIR, input_filename)
    
    try:
        with open(input_path, "wb") as f:
            content = await file.read()
            f.write(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ошибка сохранения файла: {str(e)}")

    base = os.path.splitext(input_filename)[0]
    output_json_filename = f"{base}_counter.json"
    output_json_path = os.path.join(OUTPUT_DIR, output_json_filename)

    try:
        results_json = process_counter_video(input_path=input_path, model_path="models/yolo11l.pt")
    except Exception as e:
        if os.path.exists(input_path):
            os.remove(input_path)
        raise HTTPException(status_code=500, detail=f"Ошибка обработки видео: {str(e)}")

    try:
        with open(output_json_path, "w", encoding="utf-8") as f:
            json.dump(results_json, f, ensure_ascii=False, indent=2)
    except Exception as e:
        if os.path.exists(input_path):
            os.remove(input_path)
        raise HTTPException(status_code=500, detail=f"Ошибка сохранения результатов: {str(e)}")

    # Удаляем временный файл после успешной обработки
    if os.path.exists(input_path):
        os.remove(input_path)
        
    return {"json_path": f"/outputs/{output_json_filename}"}


@app.post("/process/occupancy_total")
async def process_occupancy_total_endpoint(file: UploadFile = File(...)):
    """Обработка видео для получения общего подсчета людей с ROI"""
    if not file.filename.lower().endswith(('.mp4', '.avi', '.mov', '.mkv', '.webm')):
        raise HTTPException(status_code=400, detail="Поддерживаются только видео файлы")
    
    input_filename = f"{uuid.uuid4()}_{file.filename}"
    input_path = os.path.join(UPLOAD_DIR, input_filename)
    
    try:
        with open(input_path, "wb") as f:
            content = await file.read()
            f.write(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ошибка сохранения файла: {str(e)}")

    base = os.path.splitext(input_filename)[0]
    output_json_filename = f"{base}_roi_total.json"
    output_json_path = os.path.join(OUTPUT_DIR, output_json_filename)

    try:
        results_json = process_occupancy_counter_total(
            input_path=input_path,
            model_path="models/yolo11l.pt",
            roi_file="accupancy/roi.txt"
        )
    except Exception as e:
        print(traceback.format_exc())
        if os.path.exists(input_path):
            os.remove(input_path)
        raise HTTPException(status_code=500, detail=f"Ошибка обработки: {str(e)}")

    try:
        with open(output_json_path, "w", encoding="utf-8") as f:
            json.dump(results_json, f, ensure_ascii=False, indent=2)
    except Exception as e:
        if os.path.exists(input_path):
            os.remove(input_path)
        raise HTTPException(status_code=500, detail=f"Ошибка сохранения результатов: {str(e)}")

    # Удаляем временный файл после успешной обработки
    if os.path.exists(input_path):
        os.remove(input_path)
        
    return {"json_path": f"/outputs/{output_json_filename}"}


@app.get("/health")
async def health_check():
    """Проверка работоспособности API"""
    return {"status": "ok", "message": "API работает нормально"}


@app.get("/")
async def root():
    """Корневой эндпоинт"""
    return {
        "message": "Video Processing API",
        "endpoints": {
            "process_occupancy": "POST /process/occupancy",
            "process_counter": "POST /process/counter", 
            "process_occupancy_total": "POST /process/occupancy_total",
            "get_json_files": "GET /api/json-files",
            "get_json_data": "GET /api/json-data/{filename}",
            "stream_video": "GET /outputs/{filename}",
            "health": "GET /health"
        }
    }


# Запуск приложения (для дебаггинга)
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)