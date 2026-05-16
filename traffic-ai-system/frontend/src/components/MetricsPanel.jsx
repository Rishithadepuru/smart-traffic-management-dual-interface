import { motion } from 'framer-motion'

const MetricsPanel = ({ roads, controlMode, peakHour, vehiclesCleared }) => {
  const totalVehiclesActive = roads.reduce((sum, r) => sum + (r.total || 0), 0)
  const aiImprovement = controlMode === 'AI' ? (peakHour ? 56.4 : 38.2) : 0
  const avgWaitTime   = controlMode === 'AI' ? (peakHour ? 42 : 24) : (peakHour ? 85 : 55)

  return (
    <div className="glass-panel p-5 rounded-xl border-[#2a2a3a]">
      <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
        <span>🌐</span> Live Metric Feed
      </h2>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-gradient-to-br from-[#0a0a0c] to-[#121216] p-3 rounded-xl border border-[#1f1f2e] relative overflow-hidden">
          <div className="text-[9px] text-slate-500 mb-1 font-mono uppercase tracking-widest">Avg Waiting Time</div>
          <div className="text-2xl font-black text-white flex items-baseline gap-1">
            {avgWaitTime}<span className="text-xs text-slate-500 font-mono">s</span>
          </div>
          {controlMode === 'AI' && (
            <div className="absolute -right-2 -bottom-1 text-[8px] bg-green-500/20 text-green-400 px-3 py-1 rounded-full">
              -{peakHour ? 43 : 31}s vs Fixed
            </div>
          )}
        </div>
        <div className="bg-gradient-to-br from-[#0a0a0c] to-[#121216] p-3 rounded-xl border border-[#1f1f2e]">
          <div className="text-[9px] text-slate-500 mb-1 font-mono uppercase tracking-widest">Efficiency Boost</div>
          <div className={`text-2xl font-black ${controlMode === 'AI' ? 'text-[#39ff14] neon-text-green' : 'text-slate-500'}`}>
            +{aiImprovement.toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-[#0a0a0c] to-[#121216] p-3 rounded-xl border border-[#1f1f2e]">
          <div className="text-[9px] text-slate-500 mb-1 font-mono uppercase tracking-widest">Total Active</div>
          <div className="text-xl font-bold text-white font-mono">{totalVehiclesActive} <span className="text-xs text-slate-600">units</span></div>
        </div>
        <div className="bg-gradient-to-br from-[#0a0a0c] to-[#121216] p-3 rounded-xl border border-[#1f1f2e]">
          <div className="text-[9px] text-slate-500 mb-1 font-mono uppercase tracking-widest">Vehicles Cleared</div>
          <div className="text-xl font-bold text-[#00f3ff] font-mono">{vehiclesCleared} <span className="text-xs text-slate-600">units</span></div>
        </div>
      </div>
    </div>
  )
}

export default MetricsPanel
