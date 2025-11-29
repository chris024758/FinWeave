from typing import List, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import OutreachLog
from ..services import email_sender, voice_agent

router = APIRouter()


class EmailPayload(BaseModel):
    leadName: str
    recipient: Optional[str] = "lead@example.com"
    subject: Optional[str] = "Quick intro"
    body: str


class VoicePayload(BaseModel):
    leadName: str
    script: str


class OutreachLogResponse(BaseModel):
    id: int
    lead_name: str
    channel: str
    status: str
    content: Optional[str] = None


@router.post("/send-email")
def send_email(payload: EmailPayload, db: Session = Depends(get_db)):
    result = email_sender.send_email(payload.recipient, payload.subject, payload.body)
    log = OutreachLog(
        lead_name=payload.leadName,
        channel="email",
        status=result.get("status", "sent"),
        content=payload.body,
        meta=result,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return {"status": log.status, "logId": log.id}


@router.post("/voice-call")
def voice_call(payload: VoicePayload, db: Session = Depends(get_db)):
    result = voice_agent.initiate_call(payload.leadName, payload.script)
    log = OutreachLog(
        lead_name=payload.leadName,
        channel="voice",
        status=result.get("status", "initiated"),
        content=payload.script,
        meta=result,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return {"status": log.status, "logId": log.id, "script": payload.script}


@router.get("/logs", response_model=List[OutreachLogResponse])
def get_logs(db: Session = Depends(get_db)):
    logs = db.query(OutreachLog).order_by(OutreachLog.created_at.desc()).all()
    return [
        OutreachLogResponse(
            id=log.id,
            lead_name=log.lead_name,
            channel=log.channel,
            status=log.status,
            content=log.content,
        )
        for log in logs
    ]
