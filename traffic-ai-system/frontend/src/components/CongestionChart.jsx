import { motion } from 'framer-motion'

const CongestionChart = ({ roads, activeRoad, controlMode }) => {
  return (
    <div className="glass-panel p-5 rounded-xl border-[#2a2a3a]">
      <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
        <span>📊</span> Congestion Density
      </h2>
      <div className="h-36 flex items-end justify-between gap-3 px-2">
        {roads.map(road => {
          const maxScore = Math.max(1, ...roads.map(r => r.score))
          const height   = Math.max(10, (road.score / maxScore) * 100)
          const isActive = activeRoad === road.id

          return (
            <div key={road.id} className="flex flex-col items-center gap-3 flex-1 h-full justify-end relative">
              {road.penalty > 0 && controlMode === 'AI' && (
                <div className="absolute top-0 text-[10px] text-slate-500 pb-2">+P</div>
              )}
              <div className="w-full bg-[#1a1a24] rounded-t-sm relative group h-full flex flex-col justify-end border-b-2 border-slate-700">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ type: 'spring', stiffness: 60, damping: 15 }}
                  className={`w-full rounded-t-sm relative ${isActive ? 'bg-[#00f3ff] shadow-[0_0_15px_rgba(0,243,255,0.4)]' : 'bg-slate-600'}`}
                >
                  <span className="absolute -top-6 w-full text-center text-[10px] font-bold font-mono text-white">
                    {road.score}
                  </span>
                </motion.div>
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-[#00f3ff]' : 'text-slate-400'}`}>
                {road.id}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default CongestionChart
