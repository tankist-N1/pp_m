from ultralytics import YOLO
import cv2

model = YOLO("yolo11l.pt")

video_path = "counter/input.mp4"

cap = cv2.VideoCapture(video_path)
width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
half_width = width // 2

count = 0

person_sides = {}

while True:
    ret, frame = cap.read()
    if not ret:
        break

    results = model.track(frame, persist=True, tracker="bytetrack.yaml", classes=[0])

    annotated_frame = results[0].plot()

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
                prev_side = person_sides[person_id]
                if prev_side == "left" and side == "right":
                    count += 1
                    person_sides[person_id] = side
                elif prev_side == "right" and side == "left":
                    count -= 1
                    person_sides[person_id] = side

    cv2.line(annotated_frame, (half_width, 0), (half_width, height), (0, 255, 255), 2)

    cv2.putText(annotated_frame, f"Count: {count}", (width - 250, 50),
                cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)

    cv2.imshow("", annotated_frame)
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
