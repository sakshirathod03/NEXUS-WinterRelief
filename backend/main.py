import logging
import os
import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import Literal

import boto3
from botocore.exceptions import BotoCoreError, ClientError
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum
from pydantic import BaseModel, Field

load_dotenv()

logger = logging.getLogger("nexus_winterrelief")
logging.basicConfig(level=logging.INFO)

AWS_REGION = os.getenv("AWS_REGION", "ap-southeast-2")
TABLE_NAME = os.getenv("DYNAMODB_TABLE", "NEXUS-WinterRelief-Requests")

dynamodb = boto3.resource("dynamodb", region_name=AWS_REGION)
table = dynamodb.Table(TABLE_NAME)

app = FastAPI(
    title="NEXUS WinterRelief API",
    description="Helping communities stay warm this winter.",
    version="2.2.0",
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class SupplyRequest(BaseModel):
    shelter_name: str = Field(min_length=2, max_length=100)
    location: str = Field(min_length=2, max_length=150)
    item: Literal["blankets", "jackets", "food"]
    quantity: int = Field(gt=0, le=100000)
    people_affected: int = Field(gt=0, le=100000)
    urgency: Literal["low", "medium", "high"]


def calculate_priority(data: dict) -> dict:
    urgency_points = {"low": 10, "medium": 25, "high": 40}
    score = (
        urgency_points[data["urgency"]]
        + min(data["people_affected"], 100) * 0.3
        + min(data["quantity"], 100) * 0.2
    )
    score = round(min(score, 100), 1)

    if score >= 65:
        priority = "Critical"
    elif score >= 45:
        priority = "High"
    elif score >= 25:
        priority = "Medium"
    else:
        priority = "Low"

    return {
        "priority_score": Decimal(str(score)),
        "priority_level": priority,
    }


def serialize_item(item: dict) -> dict:
    return {
        k: float(v) if isinstance(v, Decimal) else v
        for k, v in item.items()
    }


@app.get("/")
def home():
    return {
        "project": "NEXUS WinterRelief",
        "message": "Helping communities stay warm this winter!",
        "status": "running",
    }


@app.get("/health")
def health_check():
    try:
        table.load()
        return {
            "status": "healthy",
            "database": "connected",
            "table": TABLE_NAME,
            "region": AWS_REGION,
        }
    except (ClientError, BotoCoreError) as exc:
        logger.exception("Health check failed: %s", exc)
        raise HTTPException(
            status_code=503,
            detail="DynamoDB connection unavailable. Check AWS login and permissions.",
        )


@app.post("/requests")
def create_request(request: SupplyRequest):
    data = request.model_dump()
    data["shelter_name"] = data["shelter_name"].strip()
    data["location"] = data["location"].strip()

    if not data["shelter_name"] or not data["location"]:
        raise HTTPException(
            status_code=422,
            detail="Shelter name and location cannot be empty.",
        )

    data.update(calculate_priority(data))
    data["request_id"] = str(uuid.uuid4())
    data["created_at"] = datetime.now(timezone.utc).isoformat()

    try:
        table.put_item(Item=data)
        return {
            "message": "Winter supply request saved successfully!",
            "request": serialize_item(data),
        }
    except (ClientError, BotoCoreError) as exc:
        logger.exception("Failed to save request: %s", exc)
        raise HTTPException(
            status_code=503,
            detail="Could not save the request to DynamoDB.",
        )


@app.get("/requests")
def get_requests():
    try:
        all_requests = []
        response = table.scan()
        all_requests.extend(response.get("Items", []))

        while response.get("LastEvaluatedKey"):
            response = table.scan(ExclusiveStartKey=response["LastEvaluatedKey"])
            all_requests.extend(response.get("Items", []))

        serialized = [serialize_item(item) for item in all_requests]
        sorted_requests = sorted(
            serialized,
            key=lambda item: float(item.get("priority_score", 0)),
            reverse=True,
        )

        total_people = sum(int(r.get("people_affected", 0)) for r in sorted_requests)
        total_supplies = sum(int(r.get("quantity", 0)) for r in sorted_requests)

        return {
            "total_requests": len(sorted_requests),
            "requests": sorted_requests,
            "deltas": {
                "requests": "+1" if sorted_requests else "+0",
                "people": f"+{min(total_people, 20)}" if total_people else "+0",
                "supplies": f"+{min(total_supplies, 35)}" if total_supplies else "+0",
            },
        }
    except (ClientError, BotoCoreError) as exc:
        logger.exception("Failed to scan requests: %s", exc)
        raise HTTPException(
            status_code=503,
            detail="Could not retrieve requests from DynamoDB.",
        )


handler = Mangum(app)
