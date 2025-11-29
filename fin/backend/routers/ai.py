from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import httpx

from ..config import settings

router = APIRouter()


class EmailRequest(BaseModel):
    businessDescription: str
    leadName: str
    leadCategory: str
    leadScore: float
    distanceKm: float | None = None


class VoiceRequest(BaseModel):
    product: str
    leadName: str
    leadCategory: str
    leadScore: float


async def _call_ai(prompt: str) -> str:
    if not settings.ai_studio_api_key:
        return f"(stub) {prompt[:180]}..."
    url = "https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent"
    payload = {"contents": [{"parts": [{"text": prompt}]}]}
    params = {"key": settings.ai_studio_api_key}
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.post(url, json=payload, params=params)
        if resp.status_code != 200:
            raise HTTPException(status_code=resp.status_code, detail=resp.text)
        data = resp.json()
    try:
        return data["candidates"][0]["content"]["parts"][0]["text"]
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"AI response parse error: {exc}")


@router.post("/generate-email")
async def generate_email(payload: EmailRequest):
    prompt = (
        "Write a concise, friendly outreach email.\n"
        f"My business: {payload.businessDescription}.\n"
        f"The lead is {payload.leadName}, a {payload.leadCategory}."
        f" Lead score: {payload.leadScore} / 10."
    )
    if payload.distanceKm is not None:
        prompt += f" They are {payload.distanceKm} km away."
    prompt += " Keep it 120-150 words and add a clear call-to-action."
    text = await _call_ai(prompt)
    return {"email": text}


@router.post("/generate-voice-script")
async def generate_voice(payload: VoiceRequest):
    prompt = (
        "Create a conversational 20-second phone pitch script. "
        f"Product/service: {payload.product}. "
        f"Lead: {payload.leadName}, category: {payload.leadCategory}. "
        f"Lead score: {payload.leadScore}/10. "
        "Use a warm, concise tone and finish with a simple next step."
    )
    text = await _call_ai(prompt)
    return {"script": text}
