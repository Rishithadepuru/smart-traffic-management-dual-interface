"""
Traffic Controller
Handles all request logic and delegates to the engine service.
Kept stateless — the shared TrafficEngine instance lives in app.py.
"""
from fastapi import HTTPException
from pydantic import BaseModel
from typing import Optional


# ── Request Models ────────────────────────────────────────────────────── #

class ConfigPayload(BaseModel):
    control_mode:  Optional[str]  = None   # 'AI' | 'Fixed'
    peak_hour:     Optional[bool] = None
    network_mode:  Optional[bool] = None

class EmergencyPayload(BaseModel):
    intersection_id: str   # 'A' | 'B' | 'C'
    lane: str              # 'N' | 'S' | 'E' | 'W'


# ── Controller Functions ──────────────────────────────────────────────── #

def ctrl_get_traffic(engine):
    """GET /get-traffic — full snapshot of simulation state."""
    return engine.get_traffic()


def ctrl_simulate_step(engine):
    """POST /simulate-step — advance simulation by one tick."""
    result = engine.simulate_step()
    return result


def ctrl_decision(engine):
    """GET /decision — current active signal combos (all intersections)."""
    status = {}
    for iid, data in engine.intersections.items():
        status[iid] = {
            'active_combo': data.get('active_combo', []),
            'lane_data':    data['lane_data'],
        }
    return {'decisions': status, 'tick': engine.tick}


def ctrl_emergency(engine, payload: EmergencyPayload):
    """POST /emergency — force a lane green at a given intersection."""
    result = engine.trigger_emergency(payload.intersection_id, payload.lane)
    if 'error' in result:
        raise HTTPException(status_code=400, detail=result['error'])
    return result


def ctrl_configure(engine, payload: ConfigPayload):
    """POST /configure — update simulation settings."""
    if payload.control_mode is not None:
        engine.set_control_mode(payload.control_mode)
    if payload.peak_hour is not None:
        engine.set_peak_hour(payload.peak_hour)
    if payload.network_mode is not None:
        engine.set_network_mode(payload.network_mode)
    return {
        'control_mode': engine.control_mode,
        'peak_hour':    engine.peak_hour,
        'network_mode': engine.network_mode,
    }


def ctrl_reset(engine):
    """POST /reset — wipe all state."""
    engine.reset()
    return {'status': 'reset_complete', 'tick': 0}


def ctrl_predictions(engine, steps: int = 5):
    """GET /predict — AI forecast for next N cycles."""
    return engine.get_predictions(steps=min(steps, 10))


def ctrl_network_status(engine):
    """GET /network-status — city-wide intersection summary."""
    return engine.get_network_status()


def ctrl_history(engine, limit: int = 100):
    """GET /history — recent tick history."""
    return {'history': engine.history[-limit:], 'tick': engine.tick}
