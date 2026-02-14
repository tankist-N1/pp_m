import json
from counter.counter_processor import process_counter_video

input_video = "counter/input.mp4"

# вызываем функцию, она вернёт только JSON
results_json = process_counter_video(
    input_path=input_video,
    model_path="models/yolo11l.pt"
)

# вывод первых 10 кадров
print(json.dumps(results_json[:10], ensure_ascii=False, indent=2))
