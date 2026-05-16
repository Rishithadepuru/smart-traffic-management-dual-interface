"""
Traffic Simulation Engine
Manages multi-intersection state, tick loop, and clearance logic.
"""
import random
from typing import Dict, List, Optional

from services.aiLogic import (
    decide_combo,
    network_coordinate,
    predict_next_cycles,
    generate_network_status,
)

INTERSECTIONS = ['A', 'B', 'C']
INTERSECTION_NAMES = {
    'A': 'Downtown Alpha',
    'B': 'Midtown Beta',
    'C': 'Uptown Gamma',
}


def _empty_lane_data() -> dict:
    return {
        d: {'count': 0, 'wait': 0, 'total_cleared': 0}
        for d in ['N', 'S', 'E', 'W']
    }


def _empty_intersection() -> dict:
    return {
        'lane_data': _empty_lane_data(),
        'active_combo': [],
    }


class TrafficEngine:
    def __init__(self):
        self.reset()

    # ------------------------------------------------------------------ #
    #  State Management                                                    #
    # ------------------------------------------------------------------ #

    def reset(self):
        self.intersections: Dict[str, dict] = {
            iid: _empty_intersection() for iid in INTERSECTIONS
        }
        self.history: List[dict]  = []
        self.tick: int            = 0
        self.control_mode: str    = 'AI'
        self.peak_hour: bool      = False
        self.fixed_index: int     = 0
        self.network_mode: bool   = False

    def get_state(self) -> dict:
        return {
            'intersections': self.intersections,
            'tick':          self.tick,
            'history':       self.history[-100:],
            'control_mode':  self.control_mode,
            'peak_hour':     self.peak_hour,
            'network_mode':  self.network_mode,
        }

    def get_traffic(self) -> dict:
        """Snapshot of all intersection states."""
        return {
            'intersections': self.intersections,
            'tick':          self.tick,
            'control_mode':  self.control_mode,
            'peak_hour':     self.peak_hour,
            'network_mode':  self.network_mode,
        }

    # ------------------------------------------------------------------ #
    #  Core Simulation                                                     #
    # ------------------------------------------------------------------ #

    def _simulate_single(self, iid: str) -> dict:
        """One tick for a single intersection."""
        multiplier  = 3 if self.peak_hour else 1
        idata       = self.intersections[iid]
        lane_data   = idata['lane_data']

        # 1. Vehicle Arrivals + Wait Increment
        for lane in ['N', 'S', 'E', 'W']:
            new_cars = random.randint(0, 4) * multiplier
            lane_data[lane]['count'] += new_cars
            if lane_data[lane]['count'] > 0:
                lane_data[lane]['wait'] += 1

        # 2. Signal Decision
        best_combo = decide_combo(
            lane_data, self.control_mode, self.fixed_index, self.peak_hour
        )
        if self.control_mode == 'Fixed':
            self.fixed_index = (self.fixed_index + 1) % 6

        idata['active_combo'] = best_combo

        # 3. Clearance
        clearance_rate = 22 if self.peak_hour else 12
        for lane in best_combo:
            cleared = min(lane_data[lane]['count'], clearance_rate)
            lane_data[lane]['count'] -= cleared
            lane_data[lane]['total_cleared'] += cleared
            if lane_data[lane]['count'] <= 0:
                lane_data[lane]['count'] = 0
                lane_data[lane]['wait']  = 0

        # 4. Metrics
        avg_q      = sum(l['count'] for l in lane_data.values()) / 4.0
        total_wait = sum(l['wait']  for l in lane_data.values())
        tot_cleared= sum(l['total_cleared'] for l in lane_data.values())

        return {
            'intersection_id': iid,
            'lane_data':       lane_data,
            'active_combo':    best_combo,
            'avg_queue':       avg_q,
            'total_wait':      total_wait,
            'total_cleared':   tot_cleared,
        }

    def simulate_step(self) -> dict:
        """
        Run one tick.
        In network mode, simulate all three intersections and coordinate.
        In single mode, only simulate intersection A (primary).
        """
        if self.network_mode:
            results = {}
            for iid in INTERSECTIONS:
                results[iid] = self._simulate_single(iid)

            # City-Wide AI Coordination pass
            network_coordinate(self.intersections, self.peak_hour)

            self.tick += 1

            # Record consolidated history (primary intersection A for trend)
            a_result = results['A']
            self.history.append({
                'tick':       self.tick,
                'avg_queue':  a_result['avg_queue'],
                'total_wait': a_result['total_wait'],
                'cleared':    a_result['total_cleared'],
                'mode':       self.control_mode,
            })

            return {
                'mode':   'network',
                'tick':   self.tick,
                'results': results,
                'network_status': generate_network_status(self.intersections),
            }
        else:
            result = self._simulate_single('A')
            self.tick += 1
            self.history.append({
                'tick':       self.tick,
                'avg_queue':  result['avg_queue'],
                'total_wait': result['total_wait'],
                'cleared':    result['total_cleared'],
                'mode':       self.control_mode,
            })
            return {
                'mode':          'single',
                'tick':          self.tick,
                'intersection_id': 'A',
                'lane_data':     result['lane_data'],
                'active_combo':  result['active_combo'],
                'avg_queue':     result['avg_queue'],
                'total_wait':    result['total_wait'],
            }

    # ------------------------------------------------------------------ #
    #  Emergency Override                                                  #
    # ------------------------------------------------------------------ #

    def trigger_emergency(self, intersection_id: str, lane: str) -> dict:
        if intersection_id not in self.intersections:
            return {'error': f'Unknown intersection {intersection_id}'}
        self.intersections[intersection_id]['active_combo'] = [lane]
        return {
            'status':       'emergency_active',
            'intersection': intersection_id,
            'lane':         lane,
            'message':      f'Emergency override active: {lane} lane cleared at {intersection_id}',
        }

    # ------------------------------------------------------------------ #
    #  Prediction                                                          #
    # ------------------------------------------------------------------ #

    def get_predictions(self, steps: int = 5) -> dict:
        preds = predict_next_cycles(self.history, steps)
        return {
            'predictions': preds,
            'current_tick': self.tick,
            'steps': steps,
        }

    # ------------------------------------------------------------------ #
    #  Network Status                                                      #
    # ------------------------------------------------------------------ #

    def get_network_status(self) -> dict:
        return generate_network_status(self.intersections)

    # ------------------------------------------------------------------ #
    #  Config Setters                                                      #
    # ------------------------------------------------------------------ #

    def set_control_mode(self, mode: str):
        if mode in ('AI', 'Fixed'):
            self.control_mode = mode
            self.fixed_index  = 0

    def set_peak_hour(self, enabled: bool):
        self.peak_hour = enabled

    def set_network_mode(self, enabled: bool):
        self.network_mode = enabled
