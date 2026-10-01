FROM python:3.11-slim

WORKDIR /app

# Dépendances système minimales pour psycopg2 et Pillow (utile dès le Sprint 2)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# PyTorch en version CPU uniquement — évite de télécharger les
# dépendances CUDA (inutiles sans GPU, et ~800 Mo plus lourdes)
RUN pip install --no-cache-dir torch==2.4.1 torchvision==0.19.1 \
    --index-url https://download.pytorch.org/whl/cpu

COPY app/ app/
COPY alembic.ini .
COPY alembic/ alembic/

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
