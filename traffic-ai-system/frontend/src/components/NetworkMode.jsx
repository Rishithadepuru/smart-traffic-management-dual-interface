import { motion, AnimatePresence } from 'framer-motion'

const LEVEL_CONFIG = {
  Low:      { color: '#00f3ff', glow: 'rgba(0,243,255,0.4)',   label: '🟢 LOW',      bar: 'bg-[#00f3ff]' },
  Medium:   { color: '#ffcc00', glow: 'rgba(255,204,0,0.4)',   label: '🟡 MEDIUM',   bar: 'bg-[#ffcc00]' },
  High:     { color: '#ff6600', glow: 'rgba(255,102,0,0.4)',   label: '🟠 HIGH',     bar: 'bg-orange-500' },
  Critical: { color: '#ff3333', glow: 'rgba(255,51,51,0.5)',   label: '🔴 CRITICAL', bar: 'bg-red-500' },
}

const INTERSECTION_NAMES = { A: 'Downtown Alpha', B: 'Midtown Beta', C: 'Uptown Gamma' }
const INTERSECTION_ICONS = { A: '🏙️', B: '🏢', C: '🌆' }

// Mini lane quad for each intersection card
const LaneQuad = ({ lanes, activeCombo }) => {
  const dirs = ['N', 'S', 'E', 'W']
  return (
    <div className="grid grid-cols-2 gap-1.5 mt-3">
      {dirs.map(d => {
        const lane    = lanes[d] || { count: 0, wait: 0 }
        const isActive= activeCombo.includes(d)
        return (
          <div key={d}
            className={`flex items-center justify-between px-2 py-1.5 rounded text-[10px] font-mono border transition-all duration-300 ${
              isActive
                ? 'bg-[#39ff14]/15 border-[#39ff14]/50 shadow-[0_0_8px_rgba(57,255,20,0.2)]'
                : 'bg-[#0a0a0c] border-[#1f1f2e]'
            }`}
          >
            <span className={`font-black ${isActive ? 'text-[#39ff14]' : 'text-slate-400'}`}>{d}</span>
            <span className="text-white font-bold">{lane.count}</span>
            {isActive && <span className="text-[8px] text-[#39ff14]">●</span>}
          </div>
        )
      })}
    </div>
  )
}

// Connection line between intersections (SVG overlay)
const ConnectionLine = ({ fromLevel, toLevel }) => {
  const isCongested = fromLevel === 'Critical' || fromLevel === 'High'
  return (
    <div className="flex items-center justify-center self-center">
      <div className={`flex flex-col items-center gap-1`}>
        <div className={`h-12 w-[2px] rounded-full transition-all duration-500 ${
          isCongested
            ? 'bg-orange-500 shadow-[0_0_8px_rgba(255,102,0,0.6)] animate-pulse'
            : 'bg-[#1f1f2e]'
        }`} />
        <div className={`text-[8px] font-mono uppercase tracking-wider transition-colors duration-300 ${
          isCongested ? 'text-orange-400' : 'text-slate-700'
        }`}>
          {isCongested ? '⚠️ COORD' : '━━'}
        </div>
        <div className={`h-12 w-[2px] rounded-full transition-all duration-500 ${
          isCongested
            ? 'bg-orange-500 shadow-[0_0_8px_rgba(255,102,0,0.6)] animate-pulse'
            : 'bg-[#1f1f2e]'
        }`} />
      </div>
    </div>
  )
}

const IntersectionCard = ({ iid, data, isSelected, onClick }) => {
  if (!data) return null
  const cfg          = LEVEL_CONFIG[data.congestion_level] || LEVEL_CONFIG.Low
  const fillPct      = Math.min(100, (data.total_queue / 80) * 100)

  return (
    <motion.div
      layout
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      className={`glass-panel p-4 rounded-xl cursor-pointer transition-all duration-300 border ${
        isSelected
          ? 'ring-2 shadow-[0_0_20px_rgba(0,243,255,0.2)]'
          : 'border-[#2a2a3a] hover:border-[#3a3a4a]'
      }`}
      style={isSelected ? { borderColor: cfg.color, boxShadow: `0 0 20px ${cfg.glow}` } : {}}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{INTERSECTION_ICONS[iid]}</span>
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest text-white">{INTERSECTION_NAMES[iid]}</div>
            <div className="text-[9px] text-slate-500 font-mono">JUNCTION-{iid}</div>
          </div>
        </div>
        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-full border"
          style={{ color: cfg.color, borderColor: cfg.color + '40', backgroundColor: cfg.color + '15' }}>
          {cfg.label}
        </span>
      </div>

      {/* Queue Fill Bar */}
      <div className="mb-3">
        <div className="flex justify-between text-[9px] text-slate-500 mb-1 font-mono">
          <span>QUEUE LOAD</span>
          <span className="font-bold" style={{ color: cfg.color }}>{data.total_queue} vehicles</span>
        </div>
        <div className="h-1.5 bg-[#1a1a24] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${fillPct}%` }}
            transition={{ type: 'spring', stiffness: 80 }}
            className={`h-full rounded-full ${cfg.bar}`}
            style={{ boxShadow: `0 0 6px ${cfg.glow}` }}
          />
        </div>
      </div>

      {/* Active Signal Combo */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[9px] text-slate-500 uppercase tracking-wider">Signal:</span>
        {data.active_combo.length > 0 ? (
          data.active_combo.map(d => (
            <span key={d} className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#39ff14]/15 text-[#39ff14] border border-[#39ff14]/30">
              {d}
            </span>
          ))
        ) : (
          <span className="text-[10px] text-slate-600">–– IDLE ––</span>
        )}
      </div>

      {/* Lane Quad */}
      <LaneQuad lanes={data.lanes} activeCombo={data.active_combo} />

      {/* Stats Row */}
      <div className="flex justify-between mt-3 pt-2 border-t border-[#1f1f2e]">
        <div className="text-center">
          <div className="text-[8px] text-slate-600 uppercase tracking-wider">Wait</div>
          <div className="text-xs font-bold font-mono text-white">{data.total_wait}</div>
        </div>
        <div className="text-center">
          <div className="text-[8px] text-slate-600 uppercase tracking-wider">Cleared</div>
          <div className="text-xs font-bold font-mono text-[#00f3ff]">{data.total_cleared}</div>
        </div>
        <div className="text-center">
          <div className="text-[8px] text-slate-600 uppercase tracking-wider">Status</div>
          <div className="text-[9px] font-bold" style={{ color: cfg.color }}>
            {data.active_combo.length > 0 ? '● LIVE' : '○ IDLE'}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

const NetworkMode = ({ networkStatus, isSimulating }) => {
  const ids = ['A', 'B', 'C']

  if (!networkStatus || Object.keys(networkStatus).length === 0) {
    return (
      <div className="lg:col-span-12 glass-panel p-6 rounded-xl border-[#2a2a3a]">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-lg">🌐</span>
          <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">City-Wide Network Mode</h2>
          <span className="text-[9px] px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-400 uppercase tracking-wider">3 Junctions</span>
        </div>
        <div className="text-slate-600 italic text-center p-8 border border-dashed border-[#2a2a3a] rounded-lg text-sm">
          {isSimulating ? 'Awaiting first network tick...' : 'Start simulation with Network Mode enabled to see city-wide coordination.'}
        </div>
      </div>
    )
  }

  const levels = ids.map(id => networkStatus[id]?.congestion_level || 'Low')

  return (
    <div className="lg:col-span-12 glass-panel p-5 rounded-xl border-[#2a2a3a]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/15 border border-purple-500/30 rounded-lg shadow-[0_0_10px_rgba(168,85,247,0.2)]">
            <span className="text-lg">🌐</span>
          </div>
          <div>
            <h2 className="text-[11px] font-black text-white uppercase tracking-[0.2em]">City-Wide Network Coordination</h2>
            <p className="text-[9px] text-slate-500 font-mono mt-0.5">AI signal sharing across 3 intersections · Overflow rerouting active</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[9px] font-mono">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse shadow-[0_0_6px_rgba(168,85,247,0.6)]" />
          <span className="text-purple-300 uppercase tracking-widest">Network Sync Active</span>
        </div>
      </div>

      {/* Intersection Cards + Connection Lines */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-start">
        {ids.map((iid, i) => (
          <>
            <IntersectionCard
              key={iid}
              iid={iid}
              data={networkStatus[iid]}
              isSelected={false}
              onClick={() => {}}
            />
            {i < ids.length - 1 && (
              <ConnectionLine
                key={`conn-${iid}`}
                fromLevel={levels[i]}
                toLevel={levels[i + 1]}
              />
            )}
          </>
        ))}
      </div>

      {/* Network Health Summary Bar */}
      <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-[#1f1f2e]">
        {ids.map(iid => {
          const d   = networkStatus[iid]
          const cfg = d ? LEVEL_CONFIG[d.congestion_level] : LEVEL_CONFIG.Low
          return (
            <div key={iid} className="flex items-center gap-3 bg-[#0a0a0c] border border-[#1f1f2e] rounded-lg px-3 py-2">
              <span className="text-sm">{INTERSECTION_ICONS[iid]}</span>
              <div className="flex-1 min-w-0">
                <div className="text-[9px] text-slate-500 uppercase tracking-wider truncate">{INTERSECTION_NAMES[iid]}</div>
                <div className="text-[11px] font-black font-mono" style={{ color: cfg.color }}>
                  {d?.total_queue ?? 0} queued · {d?.total_cleared ?? 0} cleared
                </div>
              </div>
              <div className="w-1.5 h-8 rounded-full" style={{ background: cfg.color, boxShadow: `0 0 6px ${cfg.glow}` }} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default NetworkMode
