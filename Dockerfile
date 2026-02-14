FROM nvidia/cuda:12.1.0-runtime-ubuntu22.04

WORKDIR /app

COPY requirements.txt /app/requirements.txt

RUN apt-get update && apt-get install -y python3 python3-pip

RUN pip3 install --upgrade pip

RUN pip install torch==2.4.0 torchvision torchaudio \
    --index-url https://download.pytorch.org/whl/cu121

RUN pip install ultralytics

RUN pip install -r requirements.txt

COPY . /app

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]