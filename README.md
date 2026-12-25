# 🌴 Dattier App V2 — Intelligent Date Palm Disease Diagnosis

**A full-stack AI-powered platform for date palm disease diagnosis and agricultural management.**

## 📌 Project Overview

Dattier App V2 is a web-based application designed to facilitate the diagnosis of date palm diseases through artificial intelligence and provide tools for agricultural management.

The application builds upon a previously trained **ResNet18 deep learning model** developed during an internship project and integrates it into a complete software architecture.

It combines image-based disease diagnosis, image quality assessment, Out-of-Distribution (OOD) detection, prediction calibration, and Grad-CAM visualization with a database-backed management platform.

## 🎯 Main Objectives

- Automate date palm disease diagnosis from uploaded images.
- Integrate an existing trained ResNet18 model into a REST API.
- Assess input image quality before diagnosis.
- Detect images that differ significantly from the model's training distribution.
- Improve prediction reliability through probability calibration.
- Provide visual explanations using Grad-CAM.
- Manage users, regions, agricultural parcels, and diagnostic history.
- Provide dashboards for monitoring diagnostic activities.

## 🏗️ System Architecture

The application follows a modular architecture based on three main components:

```text
                 DATTIER APP V2
                       |
          +------------+------------+
          |                         |
      FRONTEND                   BACKEND
      React + Vite              FastAPI
          |                         |
          |                 +-------+-------+
          |                 |               |
          |             REST API        ML ENGINE
          |                 |               |
          |             Services       ResNet18
          |                 |          OOD Detection
          |                 |          Image Quality
          |                 |          Calibration
          |                 |          Grad-CAM
          |                 |
          |             SQLAlchemy
          |                 |
          +------------+----+
                       |
                 PostgreSQL
                    + PostGIS
```

## 🧠 Artificial Intelligence Pipeline

The AI inference engine integrates several complementary components:

1. **Image Preprocessing:** prepares uploaded images for model inference.
2. **Image Quality Assessment:** evaluates the quality of input images.
3. **OOD Detection:** identifies images that may be outside the model's training distribution.
4. **ResNet18 Inference:** generates disease predictions.
5. **Probability Calibration:** adjusts predicted probabilities.
6. **Grad-CAM Visualization:** generates visual explanations of model predictions.

The trained model and its associated artifacts are stored locally and are not distributed through this repository.

## ⚙️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Deep Learning | PyTorch, ResNet18 |
| Image Processing | Pillow, OpenCV, NumPy |
| Explainable AI | Grad-CAM |
| Database | PostgreSQL, PostGIS |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Authentication | JWT |
| Deployment | Docker, Docker Compose |

## 📂 Project Structure

```text
dattier-app/
│
├── backend/
│   ├── alembic/                 # Database migrations
│   ├── app/
│   │   ├── api/                 # REST API endpoints
│   │   ├── core/                # Configuration and security
│   │   ├── db/                  # Database models and sessions
│   │   ├── ml/                  # AI inference engine
│   │   │   ├── artifacts/       # Local model artifacts
│   │   │   ├── inference.py
│   │   │   ├── preprocessing.py
│   │   │   ├── image_quality.py
│   │   │   ├── ood_detection.py
│   │   │   ├── calibration.py
│   │   │   └── visualization.py
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── scripts/
│   │   ├── services/            # Business logic
│   │   └── main.py
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 🚀 Installation and Execution

### Prerequisites

- Docker and Docker Compose
- Git
- Python 3.11+ (for local development)
- Node.js and npm (for local frontend development)

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd dattier-app
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Update the environment variables when necessary.

For production, generate a secure JWT secret and configure appropriate database credentials.

### 3. Configure ML artifacts

Place the following four files inside:

`backend/app/ml/artifacts/`

- `best_model.pt`
- `ood_reference.pt`
- `quality_thresholds.pkl`
- `temperature.json`

These files are not included in the GitHub repository.

Refer to `backend/app/ml/artifacts/README.md` for details.

### 4. Build and start the application

```bash
docker compose up --build
```

### 5. Access the application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

The frontend port depends on the Docker Compose configuration.

## 🗄️ Database Migrations

Apply database migrations using Alembic:

```bash
docker compose exec backend alembic upgrade head
```

## 🔐 Security

- JWT-based authentication.
- Password hashing.
- Environment-based configuration.
- Sensitive files excluded from version control.
- Model artifacts stored outside the public repository.

## 🛠️ Development Roadmap

| Sprint | Description |
|---|---|
| Sprint 0 | Docker infrastructure, PostgreSQL/PostGIS and FastAPI health check |
| Sprint 1 | Database models, Alembic migrations and JWT authentication |
| Sprint 2 | AI inference engine, image quality, OOD detection, calibration and diagnostic API |
| Sprint 3 | Frontend integration, dashboard and diagnostic management improvements |
| Sprint 4 | Testing, validation and deployment improvements |

## 📌 Project Context

This application is an evolution of an academic/internship deep learning project focused on date palm disease detection.

Version 2 extends the original machine learning work into a complete web-based decision-support platform.

## 👨‍💻 Author

Developed as an academic and engineering project combining:

- Artificial Intelligence
- Deep Learning
- Computer Vision
- Full-Stack Development
- Database Engineering

---

**Dattier App V2 — From Deep Learning Model to Intelligent Agricultural Application.**