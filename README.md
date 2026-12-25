# 🌴 Dattier App V2 — Intelligent Date Palm Disease Diagnosis

**A full-stack AI-powered application for date palm disease diagnosis and agricultural management.**

## 1. Project Overview

Dattier App V2 is the second phase of a three-phase project dedicated to intelligent date palm disease diagnosis.

This phase transforms the initial AI model into a complete web application integrating artificial intelligence, diagnostic management, geographical information and database management.

The application allows users to analyze date palm images, obtain AI-assisted diagnoses, manage agricultural parcels and regions, and monitor diagnostic history through an interactive interface.

## 2. Project Objectives

- Integrate the trained ResNet18 model into a complete application.
- Automate the diagnosis of date palm diseases from images.
- Provide an interface for managing diagnostic results.
- Organize agricultural data through regions and parcels.
- Maintain diagnostic history and associated information.
- Provide an administrative dashboard for application management.

## 3. Main Features

### AI-powered Disease Diagnosis
- Image upload and analysis.
- Integration of the trained deep learning model.
- Prediction of date palm diseases.
- Diagnostic visualization using Grad-CAM.
- Storage of prediction results.

### User Management
- User authentication.
- JWT-based authentication.
- User account management.
- Role-based access where configured.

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

## 4. System Architecture

The application follows a full-stack architecture composed of three main layers.

**Frontend**
- React
- Vite
- Tailwind CSS

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Alembic
- JWT Authentication

**Database**
- PostgreSQL
- PostGIS

**Artificial Intelligence**
- PyTorch
- ResNet18
- Image preprocessing
- Model inference
- Grad-CAM visualization
- Image quality analysis

## 5. AI Diagnosis Pipeline

The diagnosis process follows these main steps:

1. Image upload by the user.
2. Image preprocessing.
3. Image quality assessment.
4. Deep learning inference using the trained ResNet18 model.
5. Generation of prediction results.
6. Grad-CAM visualization to support interpretation.
7. Storage of the diagnostic result in the database.

## 6. Technologies Used

| Component | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL, PostGIS |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Authentication | JWT |
| Deep Learning | PyTorch, ResNet18 |
| Visualization | Grad-CAM |
| Deployment | Docker, Docker Compose |

## 7. Project Structure

```text
dattier-app/
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── ml/
│   │   │   └── artifacts/
│   │   ├── schemas/
│   │   ├── scripts/
│   │   └── services/
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   └── pages/
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   └── screenshots/
│
├── docker-compose.yml
├── .env.example
└── README.md
```

## 8. Installation and Configuration

### Prerequisites

- Python
- Node.js and npm
- Docker and Docker Compose
- Git

### Clone the repository

```bash
git clone https://github.com/Amine-Lmekkeddem/dattier-app-v2.git
cd dattier-app-v2
```

### Configure environment variables

```bash
cp .env.example .env
```

Configure the database connection and application security settings in `.env`.

Generate a secure JWT secret key:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Add the generated key to the appropriate environment variable.

### Configure AI model artifacts

Place the required trained model artifacts in:

```text
backend/app/ml/artifacts/
```

Refer to the documentation in that directory for the required files.

## 9. Running the Application

Build and start the application:

```bash
docker compose up --build
```

Check the backend health:

```text
http://localhost:8000/health
```

Access the interactive API documentation:

```text
http://localhost:8000/docs
```

The frontend address depends on the port configured in the Vite service.

To stop the application:

```bash
docker compose down
```

## 10. Application Screenshots

Application screenshots are available in `docs/screenshots/`.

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

## 11. API Documentation

The backend exposes REST API endpoints through FastAPI.

Interactive API documentation is available at:

```text
http://localhost:8000/docs
```

## 12. Database Management

The application uses PostgreSQL with PostGIS to manage application data and geographical information.

SQLAlchemy handles database interactions, while Alembic manages schema migrations.

## 13. Three-Phase Project Architecture

The complete project is organized into three complementary phases:

- **Phase 1 — Dattier Disease Detection:** Development and training of the deep learning model.
- **Phase 2 — Dattier App V2:** Integration of the AI model into a full-stack application for diagnosis and agricultural management.
- **Phase 3 — PalmierScan:** Development of an extended platform with a public diagnosis portal, administration dashboard and continuous learning capabilities.

Each phase builds upon the previous work while maintaining a modular project architecture.

## Author

**Amine**

Master's student in Artificial Intelligence and Data Science.

Project: Intelligent Date Palm Disease Diagnosis.