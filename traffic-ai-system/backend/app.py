"""
Smart Traffic AI — FastAPI Backend
Entry point: uvicorn app:app --reload --port 8000
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from services.trafficEngine import TrafficEngine
from routes.traffic import router

app = FastAPI(
    title="Smart Traffic AI",
    description="Production-ready adaptive traffic signal control API",
    version="2.0.0",
)

# ── CORS — allow the Vite dev server (port 5173) and any local origin ── #
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Singleton engine attached to app state ──────────────────────────── #
app.state.engine = TrafficEngine()

# ── Register routes ─────────────────────────────────────────────────── #
app.include_router(router)


@app.get("/", tags=["root"])
def root():
    return {
        "service": "Smart Traffic AI Backend",
        "version": "2.0.0",
        "docs":    "/docs",
        "status":  "online",
    }


@app.get("/health", tags=["root"])
def health():
    return {"status": "healthy"}
