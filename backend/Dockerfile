FROM docker.artifactory.eu.scor.local/python:3.12-slim

WORKDIR /app

COPY backend/requirements.txt .

RUN pip install \
    --trusted-host artifactory.eu.scor.local \
    --index-url http://artifactory.eu.scor.local/artifactory/api/pypi/pypi/simple \
    --no-cache-dir \
    -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "backend.api.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
