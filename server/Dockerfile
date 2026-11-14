FROM python:3.12-slim

RUN pip install --no-cache-dir wisp-python==0.9.0

EXPOSE 8080

CMD ["python3", "-m", "wisp.server", "--host", "0.0.0.0", "--port", "8080"]
