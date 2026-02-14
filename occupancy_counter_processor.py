import json
import cv2
from ultralytics import YOLO
from .utils import load_rois, count_people_per_roi

def process_occupancy_counter_total(
        input_path: str,
        model_path: str,
        roi_file: str
):
    """
    Считает суммарное количество людей по всем ROI для каждого кадра.
    Возвращает список словарей: {"frame": idx, "count": n}.
    """

    # Загружаем ROI
    rois = load_rois(roi_file)

    # Загружаем модель
    model = YOLO(model_path)

    # Открываем видео
    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        raise RuntimeError("Не удалось открыть входное видео")

    frame_idx = 0
    results_json = []

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        # детекция людей
        results = model(frame, verbose=False)
        person_boxes = []

        for box in results[0].boxes:
            cls_id = int(box.cls[0])
            conf = float(box.conf[0])
            if model.names[cls_id] == "person" and conf > 0.5:
                xA, yA, xB, yB = map(int, box.xyxy[0])
                person_boxes.append((xA, yA, xB, yB))

        # суммарное количество людей по всем ROI
        total_count = sum(count_people_per_roi(person_boxes, rois).values())

        results_json.append({
            "frame": frame_idx,
            "count": total_count
        })

        frame_idx += 1

    cap.release()

    with open("occupancy_total.json", "w") as f:
        json.dump(results_json, f, indent=4)

    return results_json
