# 🌴 Dattier App V2 — Intelligent Date Palm Disease Diagnosis

**A full-stack AI-powered application for date palm disease diagnosis and agricultural management.**

## 📌 Project Overview

Dattier App V2 is the second phase of a three-phase project dedicated to intelligent date palm disease diagnosis.

It transforms the deep learning model developed in Phase 1 into a complete web application, combining AI-powered image analysis with agricultural management functionalities.

The platform integrates a ResNet18 model through a REST API and provides image quality assessment, Out-of-Distribution (OOD) detection, probability calibration, and Grad-CAM visualization.

It also provides a database-backed environment for managing diagnostic activities and agricultural information.

## 🎯 Project Objectives

- Integrate the trained ResNet18 model into a complete web application.
- Provide image-based date palm disease diagnosis.
- Assess image quality before performing inference.
- Detect images outside the model's training distribution.
- Improve prediction reliability through probability calibration.
- Explain predictions using Grad-CAM.
- Manage users, regions, agricultural parcels, and diagnostic history.
- Provide dashboards for monitoring diagnostic activities.
- Establish a reusable architecture for future platform integration.

## 🏗️ Three-Phase Project Architecture

The overall project is organized into three independent but interconnected phases.

| Phase | Project | Main responsibility |
|---|---|---|
| Phase 1 | Dattier Disease Detection | Deep learning model and inference pipeline |
| Phase 2 | Dattier App V2 | Full-stack application and agricultural management |
| Phase 3 | PalmierScan | Public diagnosis platform and continuous learning |

The phases are connected through the AI model and its versioned artifacts.

- **Phase 1:** develops and exports the trained model.
- **Phase 2:** integrates the model into a business-oriented application.
- **Phase 3:** extends the diagnosis service into a public platform.

## 🧠 Artificial Intelligence Pipeline

The application integrates the inference pipeline developed in Phase 1.

### Diagnostic workflow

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

## 🏛️ System Architecture

The application follows a modular full-stack architecture.

```text
                 DATTIER APP V2
                       |
          +------------+------------+
          |                         |
       FRONTEND                  BACKEND
      React + Vite                FastAPI
          |                         |
          |                    REST API
          |                         |
          |              +----------+----------+
          |              |                     |
          |         Business Logic          ML Engine
          |              |                     |
          |         SQLAlchemy              ResNet18
          |              |                  OOD Detection
          |              |                  Image Quality
          |              |                  Calibration
          |              |                  Grad-CAM
          |              |
          +--------------+ 
                         |
                   PostgreSQL
                     + PostGIS
```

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

## 📸 Application Screenshots

Screenshots of the actual application will be available in:

`docs/screenshots/`

### Application interface

![Application interface](docs/screenshots/dashboard.png)

### Disease diagnosis

![Disease diagnosis](docs/screenshots/diagnosis.png)

### Diagnostic history

![Diagnostic history](docs/screenshots/history.png)

*Replace these example paths with the actual screenshots available in the repository.*

## 📂 Project Structure

```text
dattier-app/
│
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
│   │   ├── services/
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
├── docs/
│   └── screenshots/
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 🚀 Installation and Execution

### Prerequisites

- Git
- Docker and Docker Compose
- Python 3.11+
- Node.js and npm

### 1. Clone the repository

```bash
git clone https://github.com/Amine/dattier-app-v2.git
cd dattier-app-v2
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Configure the database connection, security settings, and other required environment variables.

For production, use secure credentials and a strong JWT secret.

### 3. Configure AI model artifacts

Place the following files in:

`backend/app/ml/artifacts/`

- `best_model.pt`
- `ood_reference.pt`
- `quality_thresholds.pkl`
- `temperature.json`

These artifacts are not included in the public repository.

Refer to `backend/app/ml/artifacts/README.md` for further instructions.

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

## 🗄️ Database Management

The application uses PostgreSQL with PostGIS for relational and geographic data management.

Database migrations are managed through Alembic.

Apply migrations using:

```bash
docker compose exec backend alembic upgrade head
```

## 🔐 Security

The application integrates several security mechanisms:

- JWT-based authentication.
- Password hashing.
- Environment-based configuration.
- Role-based access management.
- Sensitive files excluded from version control.
- Model artifacts stored outside the public repository.

## 🔗 Integration with Other Project Phases

Dattier App V2 is part of a larger project architecture.

- **Phase 1 — Dattier Disease Detection:** [Deep learning model and inference pipeline](https://github.com/Amine-Lmekkeddem/dattier-ml.git)
- **Phase 2 — Dattier App V2:** Current repository.
- **Phase 3 — PalmierScan:** [Public diagnosis platform](https://github.com/Amine-Lmekkeddem/dattier-platform.git)

The integration between phases enables the reuse of the trained AI model while keeping each application independently maintainable.

## ⚠️ Limitations

- Diagnosis reliability depends on the quality and representativeness of the training dataset.
- Predictions may be less reliable on images from environments different from the training data.
- OOD detection does not guarantee the identification of every unfamiliar image.
- Grad-CAM provides visual explanations, not proof of biological causality.
- The application is a decision-support tool and does not replace an agricultural expert.

## 🛠️ Development Roadmap

| Sprint | Description |
|---|---|
| Sprint 0 | Docker infrastructure, PostgreSQL/PostGIS and FastAPI health check |
| Sprint 1 | Database models, migrations and JWT authentication |
| Sprint 2 | AI inference engine and diagnostic API |
| Sprint 3 | Frontend integration and diagnostic management |
| Sprint 4 | Testing, validation and deployment improvements |

## 👨‍💻 Author

Developed as an academic and engineering project combining:

- Artificial Intelligence
- Deep Learning
- Computer Vision
- Full-Stack Development
- Database Engineering
- Geographic Information Systems

---

**Dattier App V2 — From AI Model to Intelligent Agricultural Management.**
