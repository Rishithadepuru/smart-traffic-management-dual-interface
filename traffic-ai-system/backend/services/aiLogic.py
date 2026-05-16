"""
AI Decision Logic & Predictive Engine
Handles signal optimization, network coordination, and traffic forecasting.
"""
import random
from collections import deque
from typing import Dict, List, Optional

VALID_COMBINATIONS = [
    ['N'], ['S'], ['E'], ['W'],
    ['N', 'S'], ['E', 'W']
]

FIXED_SEQUENCE = [['N'], ['E'], ['S'], ['W'], ['N', 'S'], ['E', 'W']]


def decide_combo(
    lane_data: dict,
    control_mode: str,
    fixed_index: int,
    peak_hour: bool
) -> List[str]:
    """
    Core AI Decision Engine.
    Scores every valid signal combination and picks the highest.
    Wait-time weighting prevents lane starvation.
    """
    if control_mode == "AI":
        best_score = -1
        best_combo = []
        for combo in VALID_COMBINATIONS:
            score = 0
            for lane in combo:
                count = lane_data[lane]['count']
                wait  = lane_data[lane]['wait']
                # Vehicle count + heavily weighted wait prevents starvation
                score += count + (wait * 2.5)
            if score > best_score:
                best_score = score
                best_combo = combo
        return best_combo
    else:
        return FIXED_SEQUENCE[fixed_index % len(FIXED_SEQUENCE)]


def ai_score_lane(lane: str, lane_data: dict) -> float:
    """Single-lane score used by network coordinator."""
    count = lane_data[lane]['count']
    wait  = lane_data[lane]['wait']
    return count + (wait * 2.5)


def network_coordinate(intersections: dict, peak_hour: bool) -> None:
    """
    City-Wide Network Coordination Logic.
    If Intersection A is heavily congested, Intersections B & C extend
    their green phases on the connecting lanes to absorb overflow.

    Modeled as a simple congestion-propagation rule:
      - Compute total queue for each intersection.
      - If an intersection's queue is >= OVERFLOW_THRESHOLD, flag it.
      - Downstream intersections add a 'network_bias' to the busiest lanes
        pointing AWAY from the congested node (simulating rerouting signal).
    """
    OVERFLOW_THRESHOLD = 40 if peak_hour else 25

    queues = {
        iid: sum(l['count'] for l in data['lane_data'].values())
        for iid, data in intersections.items()
    }

    # Topology: A → B → C (linear chain, can be extended)
    downstream = {'A': 'B', 'B': 'C', 'C': None}

    for iid, total_q in queues.items():
        if total_q >= OVERFLOW_THRESHOLD:
            next_iid = downstream.get(iid)
            if next_iid and next_iid in intersections:
                # Increase wait bias on downstream lanes to absorb spill
                for lane in ['N', 'S', 'E', 'W']:
                    intersections[next_iid]['lane_data'][lane]['wait'] += 1


def predict_next_cycles(history: list, steps: int = 5) -> List[dict]:
    """
    Predictive AI Module — Moving Average + Trend Extrapolation.

    Uses the last N ticks of avg_queue to compute:
      1. Exponentially Weighted Moving Average (EWMA)
      2. Linear trend slope over the window
      3. Projects `steps` cycles forward

    Returns list of predicted states: [{cycle, predicted_avg_queue, confidence}]
    """
    if len(history) < 3:
        return []

    window = history[-min(10, len(history)):]
    values = [h['avg_queue'] for h in window]

    # EWMA
    alpha = 0.3
    ewma = values[0]
    for v in values[1:]:
        ewma = alpha * v + (1 - alpha) * ewma

    # Linear trend (simple least squares over window)
    n = len(values)
    x_mean = (n - 1) / 2
    y_mean = sum(values) / n
    numerator   = sum((i - x_mean) * (values[i] - y_mean) for i in range(n))
    denominator = sum((i - x_mean) ** 2 for i in range(n)) or 1
    slope = numerator / denominator

    last_tick = history[-1]['tick']
    predictions = []
    base = ewma

    for i in range(1, steps + 1):
        projected = max(0.0, base + slope * i)
        # Confidence degrades with distance
        confidence = max(40, 95 - (i - 1) * 12)
        predictions.append({
            'cycle': last_tick + i,
            'predicted_avg_queue': round(projected, 2),
            'confidence': confidence,
            'trend': 'rising' if slope > 0.3 else ('falling' if slope < -0.3 else 'stable')
        })

    return predictions


def generate_network_status(intersections: dict) -> dict:
    """
    Summarise cross-intersection health for the mini-map panel.
    """
    status = {}
    for iid, data in intersections.items():
        total_q   = sum(l['count'] for l in data['lane_data'].values())
        total_w   = sum(l['wait']  for l in data['lane_data'].values())
        cleared   = sum(l['total_cleared'] for l in data['lane_data'].values())

        if total_q >= 60:
            level = 'Critical'
        elif total_q >= 30:
            level = 'High'
        elif total_q >= 12:
            level = 'Medium'
        else:
            level = 'Low'

        status[iid] = {
            'id': iid,
            'total_queue': total_q,
            'total_wait': total_w,
            'total_cleared': cleared,
            'congestion_level': level,
            'active_combo': data.get('active_combo', []),
            'lanes': data['lane_data']
        }
    return status
