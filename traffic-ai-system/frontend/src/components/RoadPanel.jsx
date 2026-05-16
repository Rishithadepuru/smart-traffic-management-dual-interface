import { motion } from 'framer-motion'
import MockVideoFeed from './MockVideoFeed'

const ROAD_NAMES = ['North', 'South', 'East', 'West']

const RoadPanel = ({ road, isActive, signalState, activeLanePhase, countdown, onEmergency, mode, customEmergencyId }) => {
  const isGreen  = isActive && signalState === 'Green'
  const isYellow = isActive && signalState === 'Yellow'

  const isIncomingActive = isGreen && activeLanePhase === 'incoming'
  const isOutgoingActive = isGreen && activeLanePhase === 'outgoing'

  const isEmergency = road.hasAmbulance || customEmergencyId === road.id

  const levelColors = {
    Low:    'text-blue-400 bg-blue-400/10 border-blue-400/30',
    Medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    High:   'text-red-400 bg-red-400/10 border-red-400/30',
  }

  return (
    <motion.div
      layout
      className={`glass-panel p-5 rounded-2xl relative transition-all duration-500 overflow-visible 
        ${isEmergency
          ? 'ring-4 ring-red-500 shadow-[0_0_30px_rgba(239,68,68,0.5)] z-10 scale-[1.02]'
          : isActive
            ? 'ring-2 ring-[#00f3ff] shadow-[0_0_20px_rgba(0,243,255,0.15)] z-0'
            : 'border-[#2a2a3a] z-0'
        }`}
    >
      {isEmergency && (
        <div className="absolute -top-4 -right-4 bg-red-600 border-[3px] border-white text-white font-black text-xs px-4 py-2 rounded-xl shadow-[0_0_20px_red] z-50 animate-pulse tracking-widest uppercase">
          🚨 Emergency Priority
        </div>
      )}

      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <h2 className={`text-xl font-bold uppercase tracking-widest ${isActive ? 'text-[#00f3ff] neon-text-blue' : 'text-slate-300'}`}>
            {road.id}
          </h2>
          <span className="text-[10px] text-slate-500 font-mono">CAM-0{ROAD_NAMES.indexOf(road.id) + 1}</span>
        </div>
        <span className={`px-2 py-1 rounded text-[10px] font-bold border uppercase tracking-wider ${levelColors[road.level]}`}>
          {road.level} Density
        </span>
      </div>

      <div className="flex gap-4">
        <div className={`relative w-full h-[220px] bg-[#08080a] rounded-xl overflow-hidden border-2 ${isEmergency ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)]' : 'border-[#2a2a3a]'} video-grid transition-all duration-300`}>
          <MockVideoFeed road={road} isIncomingActive={isIncomingActive} isOutgoingActive={isOutgoingActive} />
        </div>

        <div className="traffic-light-container p-3 rounded-xl flex flex-col items-center justify-between min-w-[75px] max-h-[220px]">
          <div className="flex flex-col gap-4 w-full items-center mt-2">
            <div className={`light red ${(!isActive || signalState === 'Red') ? 'active' : ''}`} />
            <div className={`light yellow ${isYellow ? 'active' : ''}`} />
            <div className={`light green ${isGreen ? 'active' : ''}`} />
          </div>
          <div className="mb-2 text-center w-full">
            {isActive && countdown > 0 ? (
              <div className={`text-2xl font-mono font-black tracking-wider ${isGreen ? 'text-[#39ff14] neon-text-green' : 'text-[#ffcc00]'} drop-shadow-md`}>
                {String(countdown).padStart(2, '0')}s
              </div>
            ) : (
              <div className="text-2xl font-mono font-black text-red-500/30">--</div>
            )}
          </div>
        </div>
      </div>

      {/* Direction Stats */}
      <div className="mt-5 bg-[#0a0a0c] border border-[#2a2a3a] rounded-lg overflow-hidden flex divide-x divide-[#2a2a3a] shadow-inner">
        <div className={`flex-1 py-3 px-3 text-center border-b-[3px] transition-colors duration-300 relative
          ${isIncomingActive ? 'bg-[#39ff14]/10 border-[#39ff14]' : 'border-[#00f3ff]/20 hover:bg-[#00f3ff]/5'}`}>
          <div className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-0.5 ${isIncomingActive ? 'text-[#39ff14]' : 'text-slate-500'}`}>Incoming</div>
          <div className="text-2xl font-black text-[#00f3ff] font-mono">{road.split?.coming?.total ?? 0}</div>
          {isIncomingActive && <div className="absolute top-1 right-2 text-xs">🟢</div>}
        </div>
        <div className={`flex-1 py-3 px-3 text-center border-b-[3px] transition-colors duration-300 relative
          ${isOutgoingActive ? 'bg-[#39ff14]/10 border-[#39ff14]' : 'border-[#39ff14]/20 hover:bg-[#39ff14]/5'}`}>
          <div className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-0.5 ${isOutgoingActive ? 'text-[#39ff14]' : 'text-slate-500'}`}>Outgoing</div>
          <div className="text-2xl font-black text-[#39ff14] font-mono">{road.split?.going?.total ?? 0}</div>
          {isOutgoingActive && <div className="absolute top-1 right-2 text-xs">🟢</div>}
        </div>
        <div className="flex-1 py-3 px-3 text-center bg-gradient-to-b from-[#1a1a24] to-[#121216]">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-0.5">Total</div>
          <div className="text-2xl font-black text-white font-mono">{road.total}</div>
        </div>
      </div>

      {/* Score + Emergency Button */}
      <div className="mt-4 flex justify-between items-center text-sm bg-[#121216] py-2.5 px-4 rounded-lg border border-[#2a2a3a]">
        <div className="flex flex-col">
          <div className="text-slate-400 text-xs uppercase tracking-wider flex items-center gap-2 font-bold">
            Density Score: <strong className="text-white text-xl font-mono">{road.score}</strong>
          </div>
          {mode === 'AI' && road.penalty > 0 && (
            <div className="text-[9px] text-[#00f3ff] uppercase flex items-center gap-1 font-bold">
              <span>🧠</span> Congestion Bias: +{road.penalty}
            </div>
          )}
        </div>
        <button
          onClick={onEmergency}
          className="bg-red-500/20 text-red-400 hover:bg-red-500/30 hover:text-white active:scale-95 transition-all text-xs border border-red-500/50 px-4 py-2 rounded-md flex items-center gap-1.5 font-black uppercase tracking-widest shadow-[0_0_10px_rgba(239,68,68,0.2)]"
        >
          <span>🚨</span> Force Override
        </button>
      </div>
    </motion.div>
  )
}

export default RoadPanel
