import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import RoadPanel      from '../components/RoadPanel'
import MetricsPanel   from '../components/MetricsPanel'
import CongestionChart from '../components/CongestionChart'
import LogPanel       from '../components/LogPanel'
import HistoryTable, { generateInitialHistory } from '../components/HistoryTable'
import NetworkMode    from '../components/NetworkMode'
import PredictionPanel from '../components/PredictionPanel'
import * as api       from '../services/api'

// ── Constants (preserved from original) ──────────────────────────────── //
const VEHICLE_WEIGHTS = { bike: 1, car: 2, bus: 4, truck: 4 }
const ROAD_NAMES      = ['North', 'South', 'East', 'West']
const TIMING          = { Low: 20, Medium: 40, High: 60 }

// ── Local traffic generator (preserved from original) ─────────────────── //
const generateFreshTraffic = (isPeakHour) => {
  const multiplier = isPeakHour ? 2.8 : 1
  return ROAD_NAMES.map(id => {
    const bikeC  = Math.floor(Math.random() * 4  * multiplier)
    const bikeG  = Math.floor(Math.random() * 4  * multiplier)
    const carC   = Math.floor((Math.random() * 6 + 1) * multiplier)
    const carG   = Math.floor((Math.random() * 6 + 1) * multiplier)
    const busC   = Math.floor(Math.random() * 2  * multiplier)
    const busG   = Math.floor(Math.random() * 2  * multiplier)
    const truckC = Math.floor(Math.random() * 2  * multiplier)
    const truckG = Math.floor(Math.random() * 2  * multiplier)

    const coming = bikeC + carC + busC + truckC
    const going  = bikeG + carG + busG + truckG
    const total  = coming + going

    const hasAmbulance = Math.random() < (isPeakHour ? 0.08 : 0.03)

    const score = Math.floor(
      (bikeC + bikeG) * VEHICLE_WEIGHTS.bike +
      (carC  + carG)  * VEHICLE_WEIGHTS.car  +
      (busC  + busG)  * VEHICLE_WEIGHTS.bus  +
      (truckC + truckG) * VEHICLE_WEIGHTS.truck
    )

    let level = 'Low'
    if      (score >= (40 * (isPeakHour ? 1.5 : 1))) level = 'High'
    else if (score >= (20 * (isPeakHour ? 1.2 : 1))) level = 'Medium'

    return {
      id,
      split: {
        coming: { bike: bikeC, car: carC, bus: busC, truck: truckC, total: coming },
        going:  { bike: bikeG, car: carG, bus: busG, truck: truckG, total: going  },
      },
      total, score, level, hasAmbulance, penalty: 0,
    }
  })
}

// ────────────────────────────────────────────────────────────────────── //
const Dashboard = () => {
  // ── Original state (preserved) ──────────────────────────────────── //
  const [isSimulating,       setIsSimulating]       = useState(false)
  const [controlMode,        setControlModeLocal]   = useState('AI')
  const [peakHour,           setPeakHourLocal]      = useState(false)
  const [roads,              setRoads]              = useState(() => generateFreshTraffic(false))
  const [history,            setHistory]            = useState(() => generateInitialHistory())
  const [activeRoad,         setActiveRoad]         = useState(null)
  const [activeDestinations, setActiveDestinations] = useState([])
  const [signalState,        setSignalState]        = useState('Red')
  const [countdown,          setCountdown]          = useState(0)
  const [logs,               setLogs]               = useState([])
  const [emergency,          setEmergency]          = useState(null)
  const [vehiclesCleared,    setVehiclesCleared]    = useState(0)

  // ── NEW: Network & Prediction state ─────────────────────────────── //
  const [networkMode,    setNetworkModeLocal] = useState(false)
  const [networkStatus,  setNetworkStatus]    = useState({})
  const [predictions,    setPredictions]      = useState([])
  const [currentTick,    setCurrentTick]      = useState(0)
  const [backendOnline,  setBackendOnline]    = useState(false)

  const timerRef  = useRef(null)
  const pollRef   = useRef(null)
  const logIdRef  = useRef(0)

  // ── Utility ─────────────────────────────────────────────────────── //
  const addLog = useCallback((msg, type = 'info') => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    logIdRef.current += 1
    setLogs(prev => [{ time, msg, type, id: logIdRef.current }, ...prev.slice(0, 49)])
  }, [])

  // ── Backend health check ─────────────────────────────────────────── //
  useEffect(() => {
    fetch('/api/get-traffic')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(() => { setBackendOnline(true); addLog('🔗 Backend API connected.', 'system') })
      .catch(()  => { setBackendOnline(false); addLog('⚠️ Backend offline — running in local mode.', 'warning') })
  }, [])

  // ── Sync settings to backend when they change ────────────────────── //
  const syncConfig = useCallback(async (mode, peak, network) => {
    if (!backendOnline) return
    try {
      await api.configure({ control_mode: mode, peak_hour: peak, network_mode: network })
    } catch { /* non-fatal */ }
  }, [backendOnline])

  const setControlMode = (mode) => {
    setControlModeLocal(mode)
    syncConfig(mode, peakHour, networkMode)
  }
  const setPeakHour = (val) => {
    setPeakHourLocal(val)
    syncConfig(controlMode, val, networkMode)
    if (isSimulating) addLog(val ? '⚠️ PEAK HOUR ENABLED: Traffic volume scaling up.' : '📉 PEAK HOUR DISABLED: Standard operations resumed.', 'system')
  }
  const setNetworkMode = (val) => {
    setNetworkModeLocal(val)
    syncConfig(controlMode, peakHour, val)
    addLog(val ? '🌐 NETWORK MODE: City-wide coordination enabled.' : '🔲 NETWORK MODE: Reverted to single-intersection.', 'network')
  }

  // ── Backend polling (predictions + network status) ───────────────── //
  useEffect(() => {
    if (!isSimulating || !backendOnline) return
    const poll = async () => {
      try {
        const [predData, netData] = await Promise.all([
          api.getPredictions(5),
          networkMode ? api.getNetworkStatus() : Promise.resolve(null),
        ])
        if (predData?.predictions) {
          setPredictions(predData.predictions)
          setCurrentTick(predData.current_tick)
          if (predData.predictions.length > 0) {
            const t = predData.predictions[0].trend
            if (t === 'rising') addLog(`🔮 AI FORECAST: Congestion trending upward — next ${predData.predictions.length} cycles.`, 'predict')
          }
        }
        if (netData) setNetworkStatus(netData)
      } catch { /* non-fatal */ }
    }
    poll() // immediate first call
    pollRef.current = setInterval(poll, 5000)
    return () => clearInterval(pollRef.current)
  }, [isSimulating, backendOnline, networkMode])

  // ── Countdown timer ──────────────────────────────────────────────── //
  useEffect(() => {
    if (!isSimulating) return
    timerRef.current = setInterval(() => {
      setCountdown(prev => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [isSimulating])

  // ── Phase transitions (preserved logic) ─────────────────────────── //
  useEffect(() => {
    if (!isSimulating) return
    if (countdown === 0) {
      if (signalState === 'Green' && activeRoad) {
        const clearance_rate = peakHour ? 25 : 15
        let newRoads = [...roads]
        let totalCleared = 0

        const deductVehicles = (splitSide, amount) => {
          let amt = amount
          ;['car', 'bike', 'bus', 'truck'].forEach(type => {
            const able = Math.min(splitSide[type], amt)
            splitSide[type] -= able
            amt -= able
          })
          splitSide.total = splitSide.car + splitSide.bike + splitSide.bus + splitSide.truck
        }

        const srcIdx = newRoads.findIndex(r => r.id === activeRoad)
        if (srcIdx > -1) {
          const r = { ...newRoads[srcIdx], split: { ...newRoads[srcIdx].split, going: { ...newRoads[srcIdx].split.going } } }
          const startTotal = r.split.going.total
          deductVehicles(r.split.going, clearance_rate * Math.max(1, activeDestinations.length))
          totalCleared += (startTotal - r.split.going.total)
          r.total = r.split.coming.total + r.split.going.total
          newRoads[srcIdx] = r
        }

        activeDestinations.forEach(destId => {
          const destIdx = newRoads.findIndex(r => r.id === destId)
          if (destIdx > -1) {
            const r = { ...newRoads[destIdx], split: { ...newRoads[destIdx].split, coming: { ...newRoads[destIdx].split.coming } } }
            const startTotal = r.split.coming.total
            deductVehicles(r.split.coming, clearance_rate)
            totalCleared += (startTotal - r.split.coming.total)
            r.total = r.split.coming.total + r.split.going.total
            newRoads[destIdx] = r
          }
        })

        setRoads(newRoads)
        setVehiclesCleared(prev => prev + totalCleared)
        setHistory(prev => {
          const newH = [...prev]
          const last = { ...newH[newH.length - 1] }
          last.count += totalCleared
          newH[newH.length - 1] = last
          return newH
        })

        // Backend step (fire & forget for network / prediction data)
        if (backendOnline) {
          api.simulateStep().then(data => {
            if (data?.network_status) setNetworkStatus(data.network_status)
            setCurrentTick(data?.tick || 0)
          }).catch(() => {})
        }

        setSignalState('Yellow')
        setCountdown(3)
        addLog(`Transition: Concluding multi-lane flow from ${activeRoad}.`, 'warning')

      } else if (signalState === 'Yellow' || !activeRoad) {
        cycleToNextRoad()
      }
    }
  }, [countdown, isSimulating, signalState, activeRoad])

  // ── Core cycle logic (preserved from original) ──────────────────── //
  const cycleToNextRoad = useCallback(() => {
    const freshTrafficData = generateFreshTraffic(peakHour)
    let currentRoads = roads.map(r => {
      const fresh = freshTrafficData.find(f => f.id === r.id)
      return { ...fresh, penalty: r.penalty || 0 }
    })

    let nextRoadObj

    if (emergency) {
      nextRoadObj = currentRoads.find(r => r.id === emergency.road)
      setEmergency(null)
      addLog(`🚨 MANUAL OVERRIDE: Granting absolute priority to ${nextRoadObj.id}. All other blocks halted.`, 'emergency')
    }

    if (!nextRoadObj) {
      const autoEmg = currentRoads.find(r => r.hasAmbulance)
      if (autoEmg) {
        nextRoadObj = autoEmg
        addLog(`🚑 EMERGENCY DETECTED in network: Total junction lockdown for ${nextRoadObj.id} Route clearance!`, 'emergency')
      }
    }

    if (!nextRoadObj) {
      if (controlMode === 'Fixed') {
        const fixedOrder = ['North', 'East', 'South', 'West']
        const currIdx    = fixedOrder.indexOf(activeRoad)
        const nextId     = fixedOrder[(currIdx + 1) % 4] || 'North'
        nextRoadObj      = currentRoads.find(r => r.id === nextId)
      } else {
        const sorted       = [...currentRoads].sort((a, b) => (b.score + b.penalty) - (a.score + a.penalty))
        nextRoadObj        = sorted[0]
        const naturalWinner= [...currentRoads].sort((a, b) => b.score - a.score)[0]
        if (naturalWinner.id !== nextRoadObj.id && nextRoadObj.penalty > 0) {
          addLog(`🧠 MEMORY ROUTING: ${nextRoadObj.id} acquired control node to clear stagnant queue.`, 'ai')
        } else {
          addLog(`🧠 GRID ANALYSIS: ${nextRoadObj.id} chosen based strictly on local density (Score: ${nextRoadObj.score}).`, 'ai')
        }
      }
    }

    currentRoads = currentRoads.map(r => {
      if (r.id === nextRoadObj.id) return { ...r, penalty: 0 }
      const bump = r.score >= 40 ? 8 : r.score >= 20 ? 4 : 2
      return { ...r, penalty: r.penalty + bump }
    })
    setRoads(currentRoads)

    const possibleRoutes = currentRoads.filter(r => r.id !== nextRoadObj.id)
    const combinedScore  = possibleRoutes.reduce((sum, r) => sum + r.score, 0)
    const threshold3     = peakHour ? 150 : 90
    const threshold2     = peakHour ? 80  : 45
    let numDests = 1
    if (combinedScore >= threshold3) numDests = 3
    else if (combinedScore >= threshold2) numDests = 2

    const chosenDests = possibleRoutes.sort((a, b) => b.score - a.score).slice(0, numDests).map(r => r.id)
    setActiveDestinations(chosenDests)
    setActiveRoad(nextRoadObj.id)
    setSignalState('Green')
    addLog(`🔀 DYNAMIC ROUTING: ${nextRoadObj.id} Outgoing mapped to [${chosenDests.join(', ')}] Incoming Based On Demand.`, 'ai')

    let assignTime = controlMode === 'Fixed' ? (peakHour ? 15 : 10) : (Math.floor(TIMING[nextRoadObj.level] / 2) || 12)
    if (nextRoadObj.hasAmbulance || emergency) assignTime = 20
    setCountdown(assignTime)
  }, [roads, controlMode, peakHour, activeRoad, emergency, addLog])

  const startSimulation = () => {
    setIsSimulating(true)
    addLog('🟢 Central Data Stream Connected. System Boot.', 'system')
    if (backendOnline) addLog('🔗 Backend API active — network & prediction data live.', 'system')
    if (!activeRoad) cycleToNextRoad()
  }

  const stopSimulation = () => {
    setIsSimulating(false)
    addLog('🔴 Simulation System Disconnected.', 'system')
  }

  const triggerEmergency = useCallback(async (roadId) => {
    if (activeRoad === roadId && signalState === 'Green') {
      setCountdown(prev => prev + 15)
      addLog(`Manual Extension: +15s explicitly granted to ${roadId}.`, 'ai')
    } else {
      setEmergency({ road: roadId })
      if (signalState === 'Green') {
        setSignalState('Yellow')
        setCountdown(3)
        addLog('🚨 PRIORITY BREACH: Force-stopping active node for emergency!', 'emergency')
      }
    }
    if (backendOnline) {
      try {
        await api.triggerEmergency('A', roadId[0])
      } catch { /* non-fatal */ }
    }
  }, [activeRoad, signalState, addLog, backendOnline])

  const handleReset = async () => {
    setRoads(generateFreshTraffic(false))
    setHistory(generateInitialHistory())
    setActiveRoad(null)
    setActiveDestinations([])
    setSignalState('Red')
    setCountdown(0)
    setLogs([])
    setEmergency(null)
    setVehiclesCleared(0)
    setIsSimulating(false)
    setPredictions([])
    setNetworkStatus({})
    setCurrentTick(0)
    if (backendOnline) {
      try { await api.resetSimulation() } catch { /* non-fatal */ }
    }
    addLog('🔄 System reset complete.', 'system')
  }

  // ─────────────────────────────────────────────────────────────────── //
  return (
    <div className="min-h-screen pb-12 flex flex-col relative w-full">

      {/* ── NAV ───────────────────────────────────────────────────── */}
      <nav className="glass-panel sticky top-0 z-50 px-4 md:px-6 py-3 border-b border-[#2a2a3a]">
        <div className="max-w-[1500px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">

          {/* Logo */}
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-[#1f1f2e] rounded-xl border border-[#2a2a3a] shadow-lg shadow-black/50">🚥</div>
            <div>
              <h1 className="text-xl md:text-2xl font-black tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-[#00f3ff] to-[#39ff14] drop-shadow-sm">
                SMART TRAFFIC AI
              </h1>
              <p className="text-[9px] text-slate-400 font-mono mt-0.5 tracking-[0.2em] uppercase">
                Strict Traffic Control Activated
                {backendOnline && <span className="ml-2 text-[#39ff14]">● API</span>}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-3">

            {/* AI / Fixed toggle */}
            <div className="flex bg-[#0a0a0c] rounded-lg p-1 border border-[#2a2a3a]">
              <button
                onClick={() => setControlMode('Fixed')}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${controlMode === 'Fixed' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >Fixed</button>
              <button
                onClick={() => setControlMode('AI')}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all flex items-center gap-1 ${controlMode === 'AI' ? 'bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 shadow-[0_0_10px_rgba(0,243,255,0.2)]' : 'text-slate-500 hover:text-slate-300'}`}
              >🧠 AI Mode</button>
            </div>

            {/* Network Mode toggle — NEW */}
            <button
              onClick={() => setNetworkMode(!networkMode)}
              className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all flex items-center gap-2 ${
                networkMode
                  ? 'bg-purple-500/20 text-purple-400 border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {networkMode ? '🌐 Network On' : '🌐 Network Mode'}
            </button>

            {/* Peak Hour */}
            <button
              onClick={() => setPeakHour(!peakHour)}
              className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all flex items-center gap-2 ${
                peakHour
                  ? 'bg-orange-500/20 text-orange-400 border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.3)]'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {peakHour ? '🔥 Peak/Rush Hour On' : 'Peak Hour Off'}
            </button>

            <div className="w-[1px] h-6 bg-[#2a2a3a] mx-1" />

            {isSimulating && (
              <button onClick={() => setCountdown(0)}
                className="text-[10px] uppercase tracking-widest font-mono px-3 py-2 bg-slate-800/80 text-slate-300 rounded border border-slate-700 hover:bg-slate-700 hover:text-white transition-colors">
                ⏭️ Skip Phase
              </button>
            )}

            {/* Reset */}
            <button onClick={handleReset}
              className="text-[10px] uppercase tracking-widest font-mono px-3 py-2 bg-slate-800/50 text-slate-500 rounded border border-slate-700 hover:text-slate-300 transition-colors">
              🔄 Reset
            </button>

            <div className={`h-2 w-2 rounded-full hidden md:block ${isSimulating ? 'bg-[#39ff14] shadow-[0_0_10px_#39ff14] animate-pulse' : 'bg-slate-600'}`} />

            {isSimulating ? (
              <button onClick={stopSimulation} className="bg-red-500/10 text-red-500 border border-red-500/50 px-5 py-2 rounded-lg hover:bg-red-500/20 active:scale-95 transition-all text-[11px] font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                Halt
              </button>
            ) : (
              <button onClick={startSimulation} className="bg-[#39ff14]/10 text-[#39ff14] border border-[#39ff14]/50 px-5 py-2 rounded-lg hover:bg-[#39ff14]/20 active:scale-95 transition-all text-[11px] font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(57,255,20,0.2)]">
                Start
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* ── MAIN ──────────────────────────────────────────────────── */}
      <main className="max-w-[1500px] w-full mx-auto p-4 sm:p-6 mt-2 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">

        {/* Road Panels (8 cols) */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          {roads.map(road => {
            const isSource  = activeRoad === road.id
            const isDest    = activeDestinations.includes(road.id)
            const isMoving  = isSource || isDest
            const currentSignal = isMoving ? signalState : 'Red'
            let phase = null
            if (isSource) phase = 'outgoing'
            if (isDest)   phase = 'incoming'

            return (
              <RoadPanel
                key={road.id}
                road={road}
                isActive={isMoving}
                signalState={currentSignal}
                activeLanePhase={phase}
                countdown={isMoving ? countdown : 0}
                onEmergency={() => triggerEmergency(road.id)}
                mode={controlMode}
                customEmergencyId={emergency?.road}
              />
            )
          })}
        </div>

        {/* Right Sidebar (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <MetricsPanel
            roads={roads}
            controlMode={controlMode}
            peakHour={peakHour}
            vehiclesCleared={vehiclesCleared}
          />
          <CongestionChart
            roads={roads}
            activeRoad={activeRoad}
            controlMode={controlMode}
          />
          <LogPanel logs={logs} />
        </div>

        {/* Prediction Panel — NEW (full width) */}
        <div className="lg:col-span-12">
          <PredictionPanel
            predictions={predictions}
            currentTick={currentTick}
            isSimulating={isSimulating}
          />
        </div>

        {/* Network Mode Panel — NEW (full width, visible when network mode on) */}
        {networkMode && (
          <motion.div
            className="lg:col-span-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4 }}
          >
            <NetworkMode
              networkStatus={networkStatus}
              isSimulating={isSimulating}
            />
          </motion.div>
        )}

        {/* 7-Day History Table (full width) */}
        <HistoryTable history={history} />

      </main>
    </div>
  )
}

export default Dashboard
