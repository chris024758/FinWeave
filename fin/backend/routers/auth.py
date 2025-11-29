from fastapi import APIRouter
from pydantic import BaseModel


router = APIRouter()


class LoginRequest(BaseModel):
    phone: str


@router.post("/login")
async def login(payload: LoginRequest):
    return {"token": "mock-token", "businessId": 1, "phone": payload.phone}
