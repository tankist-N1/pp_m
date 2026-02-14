import cv2
from ultralytics import YOLO
from .utils import draw_boxes

def process_occupancy_video(input_path: str,
                            output_path: str,
                            model_path: str,
                            fourcc: str = "mp4v") -> str:
    """
    Обрабатывает видео:
    - детектирует людей
    - рисует синие боксы
    - сохраняет новое видео
    Поддерживает выбор fourcc (mp4v, avc1, VP80).
    """

    # Загружаем модель
    model = YOLO(model_path)

    # Открываем входное видео
    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        raise RuntimeError(f"Не удалось открыть входное видео: {input_path}")

    fps = cap.get(cv2.CAP_PROP_FPS)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    # Добавили параметр fourcc
    try:
        codec = cv2.VideoWriter_fourcc(*fourcc)
    except Exception:
        raise RuntimeError(f"Неверный fourcc: {fourcc}")

    # Если расширение не указано — выбираем по кодеку
    if not any(output_path.lower().endswith(ext) for ext in [".mp4", ".webm"]):
        if fourcc.upper() in ["VP80", "VP90"]:
            output_path += ".webm"
        else:
            output_path += ".mp4"

    writer = cv2.VideoWriter(output_path, codec, fps, (width, height))
    if not writer.isOpened():
        raise RuntimeError(f"Не удалось открыть VideoWriter для {output_path}")

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        # Детекция
        results = model(frame, verbose=False)
        person_boxes = []

        for box in results[0].boxes:
            cls_id = int(box.cls[0])
            conf = float(box.conf[0])
            if model.names[cls_id] == "person" and conf > 0.5:
                xA, yA, xB, yB = map(int, box.xyxy[0])
                person_boxes.append((xA, yA, xB, yB))

        # Рисуем
        draw_boxes(frame, person_boxes)

        writer.write(frame)

    cap.release()
    writer.release()

    return output_path
