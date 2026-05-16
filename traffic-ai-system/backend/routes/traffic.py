"""
Traffic API Routes
All endpoints are registered here and wired to controller functions.
"""
from fastapi import APIRouter, Query, Depends

from controllers.traffic_controller import (
    EmergencyPayload,
    ConfigPayload,
    ctrl_get_traffic,
    ctrl_simulate_step,
    ctrl_decision,
    ctrl_emergency,
    ctrl_configure,
    ctrl_reset,
    ctrl_predictions,
    ctrl_network_status,
    ctrl_history,
)

router = APIRouter(prefix="/api", tags=["traffic"])


# ── Dependency: engine injection ─────────────────────────────────────── #
# The engine singleton is attached to app.state in app.py and injected
# via a simple request-state dependency.

from fastapi import Request

def get_engine(request: Request):
    return request.app.state.engine


# ── Routes ───────────────────────────────────────────────────────────── #

@router.get("/get-traffic",        summary="Full state snapshot")
def get_traffic(engine=Depends(get_engine)):
    return ctrl_get_traffic(engine)


@router.post("/simulate-step",     summary="Advance one simulation tick")
def simulate_step(engine=Depends(get_engine)):
    return ctrl_simulate_step(engine)


@router.get("/decision",           summary="Current active signal decisions")
def decision(engine=Depends(get_engine)):
    return ctrl_decision(engine)


@router.post("/emergency",         summary="Force emergency lane override")
def emergency(payload: EmergencyPayload, engine=Depends(get_engine)):
    return ctrl_emergency(engine, payload)


@router.post("/configure",         summary="Update simulation configuration")
def configure(payload: ConfigPayload, engine=Depends(get_engine)):
    return ctrl_configure(engine, payload)


@router.post("/reset",             summary="Reset all simulation state")
def reset(engine=Depends(get_engine)):
    return ctrl_reset(engine)


@router.get("/predict",            summary="AI traffic predictions (next N cycles)")
def predict(steps: int = Query(default=5, ge=1, le=10), engine=Depends(get_engine)):
    return ctrl_predictions(engine, steps)


@router.get("/network-status",     summary="City-wide network intersection summary")
def network_status(engine=Depends(get_engine)):
    return ctrl_network_status(engine)


@router.get("/history",            summary="Tick history")
def history(limit: int = Query(default=100, ge=1, le=500), engine=Depends(get_engine)):
    return ctrl_history(engine, limit)
