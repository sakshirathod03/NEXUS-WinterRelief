# ❄️ NEXUS WinterRelief

### Connecting Winter Aid to Communities That Need It Most

NEXUS WinterRelief is an AWS-powered winter relief coordination platform designed to help shelters and community organizations submit essential supply requests and prioritize urgent winter needs.

The platform provides a centralized dashboard for managing requests for blankets, jackets, and food, helping relief coordinators understand community needs and organize support more effectively.

## 🌟 Problem Statement

During winter, vulnerable communities often face shortages of essential supplies. Relief organizations may struggle to coordinate requests, identify urgent needs, and maintain visibility into available information.

NEXUS WinterRelief addresses this challenge through a web-based platform backed by AWS cloud services.

## 💡 Our Solution

NEXUS WinterRelief allows shelters to submit supply requests through a simple interface. The backend calculates a priority score using urgency, quantity, and the number of people affected. Requests are stored in Amazon DynamoDB and displayed on a centralized dashboard.

## ✨ Key Features

- **Shelter Request Submission:** Submit requests for blankets, jackets, and food.
- **Priority Scoring:** Calculate request priority using urgency and community impact.
- **Centralized Dashboard:** View and monitor submitted requests.
- **Cloud Database:** Store and retrieve requests using Amazon DynamoDB.
- **REST API:** Connect the frontend and backend through API Gateway.
- **Health Monitoring:** Check backend and database connectivity.
- **Responsive Interface:** Access the platform through desktop and mobile browsers.
- **Winter-Themed Experience:** A seasonal interface designed around the spirit of community support.

## AWS Architecture

The application uses the following architecture:

```mermaid
flowchart TD
    U["Shelter / Relief Coordinator"]
    F["React + Vite Frontend"]
    A["Amazon API Gateway - HTTP API"]
    L["AWS Lambda - Python 3.13"]
    M["FastAPI + Mangum"]
    D[("Amazon DynamoDB - NEXUS-WinterRelief-Requests")]

    U --> F
    F -->|"GET /health, GET /requests, POST /requests"| A
    A --> L
    L --> M
    M -->|"Read / Write requests"| D
    D --> M
    M --> L
    L --> A
    A --> F
```

### AWS Services Used

| AWS Service | Purpose |
|---|---|
| AWS Lambda | Runs the serverless backend |
| Amazon API Gateway | Exposes HTTP API endpoints |
| Amazon DynamoDB | Stores shelter requests |
| AWS IAM | Manages execution permissions |

**AWS Region:** `ap-southeast-2` (Asia Pacific – Sydney)

## 🛠️ Technology Stack

### Frontend
- React
- Vite
- JavaScript
- HTML5
- CSS3

### Backend
- Python
- FastAPI
- Pydantic
- Mangum
- Boto3

### Cloud Infrastructure
- AWS Lambda
- Amazon API Gateway
- Amazon DynamoDB

### Development Tools
- Visual Studio Code
- Git
- GitHub
- AWS CLI

## 📊 Priority Scoring

NEXUS WinterRelief uses a deterministic rule-based priority scoring system.

The score considers:

- Urgency level
- Number of people affected
- Requested supply quantity

The scoring formula is:

```python
score = urgency_points \
      + min(people_affected, 100) * 0.3 \
      + min(quantity, 100) * 0.2

score = min(score, 100)
```

Urgency points:

- Low: 10
- Medium: 25
- High: 40

Priority categories:

| Score | Priority |
|---|---|
| 65–100 | Critical |
| 45–64.99 | High |
| 25–44.99 | Medium |
| Below 25 | Low |

*Note: This is a rule-based scoring mechanism, not an AI/ML prediction model.*

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API information |
| GET | `/health` | Backend and database health |
| POST | `/requests` | Submit a new shelter request |
| GET | `/requests` | Retrieve shelter requests |

### Example Request

```json
{
  "shelter_name": "Hope Winter Shelter",
  "location": "Pune",
  "item": "blankets",
  "quantity": 50,
  "people_affected": 40,
  "urgency": "high"
}
```

## 🚀 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/sakshirathod03/NEXUS-WinterRelief.git

cd NEXUS-WinterRelief
```

### 2. Backend setup

```bash
cd backend

python -m venv .venv
```

Activate the environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your AWS credentials securely and create a `.env` file in the backend directory:

```env
AWS_REGION=ap-southeast-2
DYNAMODB_TABLE=NEXUS-WinterRelief-Requests
```

Start the backend:

```bash
uvicorn main:app --reload
```

Backend documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Open:

`http://localhost:5173`

For the deployed backend, configure the frontend API URL using `VITE_API_URL` with your API Gateway Invoke URL.

## 🔐 Security Notes

- Never commit AWS credentials or secret keys.
- Keep `.env` files out of GitHub.
- Use appropriate IAM permissions for AWS resources.
- Configure CORS for trusted frontend origins.

## 🎯 Project Impact

NEXUS WinterRelief aims to:

- Improve visibility into winter supply requests.
- Help relief teams identify urgent community needs.
- Simplify the process of submitting requests.
- Provide a centralized and scalable cloud-based platform.

## 👩‍💻 Project Information

**Project:** NEXUS WinterRelief  
**Category:** Cloud Computing / Social Impact  
**Event:** WeMakeDevs AWS Winter Hacks 2026  
**Developer:** Sakshi Rathod

### GitHub Repository

https://github.com/sakshirathod03/NEXUS-WinterRelief

---

*Built with technology, cloud computing, and a commitment to helping communities stay warm.* ❄️❤️
