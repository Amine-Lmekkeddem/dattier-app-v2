# 🌴 Dattier App V2 — Intelligent Date Palm Disease Diagnosis

**A full-stack AI-powered application for date palm disease diagnosis and agricultural management.**

## 📌 1. Project Overview

Dattier App V2 is the second phase of a three-phase project dedicated to intelligent date palm disease diagnosis.

It transforms the deep learning model developed in Phase 1 into a complete web application, combining AI-powered image analysis with agricultural management functionalities.

The platform integrates a ResNet18 model through a REST API and provides image quality assessment, Out-of-Distribution (OOD) detection, probability calibration, and Grad-CAM visualization.

It also provides a database-backed environment for managing diagnostic activities and agricultural information.

## 🎯 2. Project Objectives

- Integrate the trained ResNet18 model into a complete web application.
- Provide image-based date palm disease diagnosis.
- Assess image quality before performing inference.
- Detect potentially out-of-distribution images.
- Improve prediction reliability through probability calibration.
- Explain predictions using Grad-CAM.
- Manage users, regions, agricultural parcels, and diagnostic history.
- Provide dashboards for monitoring diagnostic activities.
- Establish a reusable architecture for future platform integration.

## 🚀 3. Main Features

### AI-powered Disease Diagnosis
- Image upload and analysis.
- Integration of the trained deep learning model.
- Image quality assessment.
- OOD detection.
- Prediction probability calibration.
- Grad-CAM visualization.
- Storage of diagnostic results.

### User Management
- User authentication.
- JWT-based authentication.
- User account management.
- Role-based access management.

### Agricultural Management
- Region management.
- Agricultural parcel management.
- Organization of geographical information.

### Diagnostic Management
- Diagnostic history.
- Prediction result consultation.
- Diagnostic information management.
- Expert feedback management.

### Administrative Dashboard
- Overview of application activity.
- Diagnostic statistics.
- Management of users and agricultural information.

## 🧠 4. Artificial Intelligence Pipeline

The application integrates the inference pipeline developed in Phase 1.

### Diagnostic Workflow

```text
         Uploaded Image
                |
                v
       Image Preprocessing
                |
                v
      Image Quality Assessment
                |
                v
         OOD Detection
                |
                v
        ResNet18 Inference
                |
                v
      Probability Calibration
                |
                v
             Grad-CAM
                |
                v
        Diagnostic Result
                |
                v
         Database Storage
```

### AI Components

| Component | Description |
|---|---|
| ResNet18 | Predicts the date palm disease or deficiency |
| Image Quality | Evaluates the quality of the input image |
| OOD Detection | Identifies potentially out-of-distribution images |
| Calibration | Adjusts prediction probabilities |
| Grad-CAM | Provides visual explanations of predictions |

The trained model and its associated artifacts are stored locally and are not distributed through this repository.

Refer to `backend/app/ml/artifacts/README.md` for model artifact instructions.

## 🏗️ 5. System Architecture

The application follows a modular full-stack architecture composed of frontend, backend, AI and database layers.

```text
                 DATTIER APP V2
                       |
          +------------+------------+
          |                         |
       FRONTEND                  BACKEND
     React + Vite                FastAPI
          |                         |
          |                      REST API
          |                         |
          |              +----------+----------+
          |              |                     |
          |        Business Logic          ML Engine
          |              |                     |
          |         SQLAlchemy              ResNet18
          |                                OOD Detection
          |                                Image Quality
          |                                Calibration
          |                                Grad-CAM
          |              |
          +--------------+
                         |
                   PostgreSQL
                     + PostGIS
```

## 🛠️ 6. Technologies Used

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

## 📁 7. Project Structure

```text
dattier-app/
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── ml/
│   │   │   ├── artifacts/
│   │   │   ├── inference.py
│   │   │   ├── preprocessing.py
│   │   │   ├── image_quality.py
│   │   │   ├── ood_detection.py
│   │   │   ├── calibration.py
│   │   │   └── visualization.py
│   │   ├── schemas/
│   │   ├── scripts/
│   │   └── services/
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   └── pages/
│   └── package.json
├── docs/
│   └── screenshots/
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 🚀 8. Installation and Configuration

### Prerequisites

- Git
- Docker and Docker Compose
- Python 3.11+
- Node.js and npm

### 1. Clone the repository

```bash
git clone https://github.com/Amine-Lmekkeddem/dattier-app-v2.git
cd dattier-app-v2
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Configure the database connection, security settings, and other required environment variables.

For production, use secure credentials and a strong JWT secret.

### 3. Configure AI model artifacts

Place the required trained model artifacts in:

```text
backend/app/ml/artifacts/
```

These artifacts are not included in the public repository.

Refer to `backend/app/ml/artifacts/README.md` for the required files and configuration instructions.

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

### Stop the application

```bash
docker compose down
```

## 📸 9. Application Screenshots

Screenshots of the application are available in `docs/screenshots/`.

### Application Dashboard

![Application Dashboard](docs/screenshots/dashboard.png)

### AI Disease Diagnosis

![Disease Diagnosis](docs/screenshots/diagnosis.png)

### Diagnostic History

![Diagnostic History](docs/screenshots/history.png)

### Agricultural Parcels

![Parcels Management](docs/screenshots/parcels.png)

### Regions Management

![Regions Management](docs/screenshots/regions.png)

### User Management

![Users Management](docs/screenshots/users.png)

## 📚 10. API Documentation

The backend exposes REST API endpoints through FastAPI.

Interactive API documentation is available at:

http://localhost:8000/docs

## 🗄️ 11. Database Management

The application uses PostgreSQL with PostGIS for relational and geographic data management.

SQLAlchemy handles database interactions, while Alembic manages schema migrations.

Apply migrations using:

```bash
docker compose exec backend alembic upgrade head
```

## 🔐 12. Security

The application integrates several security mechanisms:

- JWT-based authentication.
- Password hashing.
- Environment-based configuration.
- Role-based access management.
- Sensitive files excluded from version control.
- Model artifacts stored outside the public repository.

## 🔗 13. Integration with Other Project Phases

Dattier App V2 is part of a larger three-phase project architecture.

| Phase | Project | Main Responsibility |
|---|---|---|
| Phase 1 | Dattier Disease Detection | Deep learning model and inference pipeline |
| Phase 2 | Dattier App V2 | Full-stack application and agricultural management |
| Phase 3 | PalmierScan | Public diagnosis platform and continuous learning |

Related repositories:

- **Phase 1 — Dattier Disease Detection:** [Deep learning model and inference pipeline](https://github.com/Amine-Lmekkeddem/dattier-ml)
- **Phase 2 — Dattier App V2:** Current repository.
- **Phase 3 — PalmierScan:** [Public diagnosis platform](https://github.com/Amine-Lmekkeddem/dattier-platform)

The integration between phases enables the reuse of the trained AI model while keeping each application independently maintainable.

## ⚠️ 14. Limitations

- Diagnosis reliability depends on the quality and representativeness of the training dataset.
- Predictions may be less reliable on images from environments different from the training data.
- OOD detection does not guarantee the identification of every unfamiliar image.
- Grad-CAM provides visual explanations, not proof of biological causality.
- The application is a decision-support tool and does not replace an agricultural expert.

## 🛣️ 15. Development Roadmap

| Sprint | Description |
|---|---|
| Sprint 0 | Docker infrastructure, PostgreSQL/PostGIS and FastAPI health check |
| Sprint 1 | Database models, migrations and JWT authentication |
| Sprint 2 | AI inference engine and diagnostic API |
| Sprint 3 | Frontend integration and diagnostic management |
| Sprint 4 | Testing, validation and deployment improvements |

## 👨‍💻 Author

**Amine**

Master's student in Artificial Intelligence and Data Science.

Project combining:
- Artificial Intelligence
- Deep Learning
- Computer Vision
- Full-Stack Development
- Database Engineering
- Geographic Information Systems

---

**Dattier App V2 — From AI Model to Intelligent Agricultural Management.**
