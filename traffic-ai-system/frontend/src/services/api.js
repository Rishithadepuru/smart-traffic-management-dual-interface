/**
 * API Service Layer
 * All backend communication goes through here.
 * Uses fetch with the Vite proxy so no full URL is needed in dev.
 */

const BASE = '/api'

async function req(method, path, body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  }
  if (body !== null) opts.body = JSON.stringify(body)
  const res = await fetch(`${BASE}${path}`, opts)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

// ── Traffic State ──────────────────────────────────────────────────── //
export const getTraffic      = ()           => req('GET',  '/get-traffic')
export const simulateStep    = ()           => req('POST', '/simulate-step')
export const getDecision     = ()           => req('GET',  '/decision')
export const getHistory      = (limit=100)  => req('GET',  `/history?limit=${limit}`)
export const getNetworkStatus= ()           => req('GET',  '/network-status')

// ── Predictions ────────────────────────────────────────────────────── //
export const getPredictions  = (steps=5)    => req('GET',  `/predict?steps=${steps}`)

// ── Controls ───────────────────────────────────────────────────────── //
export const configure       = (payload)    => req('POST', '/configure',  payload)
export const resetSimulation = ()           => req('POST', '/reset')
export const triggerEmergency= (intersection_id, lane) =>
  req('POST', '/emergency', { intersection_id, lane })
