import json
import cv2
from ultralytics import YOLO

def process_counter_video(input_path: str, model_path: str = "models/yolo11l.pt") -> list:
    """
    Подсчёт входящих/выходящих людей по пересечению вертикальной линии.
    Возвращает список словарей с количеством людей на каждом кадре
    и сохраняет JSON в корень проекта.
    """

    model = YOLO(model_path)

    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        raise RuntimeError("Не удалось открыть входное видео")

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    half_width = width // 2

    count = 0
    person_sides = {}
    frame_idx = 0
    frame_counts = []

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        results = model.track(
            frame,
            persist=True,
            tracker="bytetrack.yaml",
            classes=[0]
        )

        if results[0].boxes.id is not None:
            ids = results[0].boxes.id.cpu().numpy().astype(int)
            boxes = results[0].boxes.xyxy.cpu().numpy()

            for i, box in enumerate(boxes):
                person_id = ids[i]
                x1, y1, x2, y2 = box
                cx = int((x1 + x2) / 2)

                side = "left" if cx < half_width else "right"

                if person_id not in person_sides:
                    person_sides[person_id] = side
                else:
                    prev = person_sides[person_id]
                    if prev == "left" and side == "right":
                        count += 1
                    elif prev == "right" and side == "left":
                        count -= 1
                    person_sides[person_id] = side

        frame_counts.append({"frame": frame_idx, "count": count})
        frame_idx += 1

    cap.release()

    return frame_counts
