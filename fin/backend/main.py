from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routers import auth, business, leads, outreach, ai

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Proximity Lead Agent", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(business.router, prefix="/business", tags=["business"])
app.include_router(leads.router, prefix="/leads", tags=["leads"])
app.include_router(ai.router, prefix="/ai", tags=["ai"])
app.include_router(outreach.router, prefix="/outreach", tags=["outreach"])


@app.get("/health")
async def health():
    return {"status": "ok"}
