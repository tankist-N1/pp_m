import cv2

def load_rois(path):
    rois = {}
    with open(path, "r") as f:
        for line in f:
            parts = line.strip().split()
            if not parts:
                continue
            name = parts[0]
            coords = list(map(float, parts[1:]))
            rois[name] = coords
    return rois

def count_people_in_rois(boxes, rois):
    """Суммарный счётчик всех людей во всех ROI"""
    count = 0
    for box in boxes:
        xA, yA, xB, yB = box
        cx, cy = (xA + xB) // 2, (yA + yB) // 2
        if any(x1 <= cx <= x2 and y1 <= cy <= y2 for x1, y1, x2, y2 in rois.values()):
            count += 1
    return count

def count_people_per_roi(boxes, rois, frame_size=None):
    counts = {}
    for name, coords in rois.items():
        x1, y1, x2, y2 = coords
        counts[name] = 0

    for xA, yA, xB, yB in boxes:
        cx, cy = (xA + xB)//2, (yA + yB)//2
        for name, (x1, y1, x2, y2) in rois.items():
            if x1 <= cx <= x2 and y1 <= cy <= y2:
                counts[name] += 1
    return counts


def draw_boxes(frame, boxes):
    for xA, yA, xB, yB in boxes:
        cv2.rectangle(frame, (xA, yA), (xB, yB), (0, 255, 0), 2)
        cv2.circle(frame, ((xA + xB)//2, (yA + yB)//2), 3, (0, 0, 255), -1)
