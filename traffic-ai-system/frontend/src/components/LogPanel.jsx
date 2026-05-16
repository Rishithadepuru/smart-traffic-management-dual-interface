import { motion, AnimatePresence } from 'framer-motion'

const LogPanel = ({ logs }) => {
  return (
    <div className="glass-panel p-4 rounded-xl border-[#2a2a3a] flex-grow flex flex-col max-h-[350px]">
      <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
        <span>📡</span> Strict Network Log
      </h2>
      <div className="flex-grow overflow-y-auto pr-2 space-y-2 font-mono text-[10px]">
        <AnimatePresence>
          {logs.map(log => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={`p-2.5 rounded border flex flex-col gap-1.5 ${
                log.type === 'emergency' ? 'bg-red-500/10 border-red-500/40 text-red-100 shadow-[0_0_10px_rgba(239,68,68,0.15)]' :
                log.type === 'ai'        ? 'bg-[#00f3ff]/5 border-[#00f3ff]/30 text-[#e0faff]' :
                log.type === 'warning'   ? 'bg-yellow-500/5 border-yellow-500/30 text-yellow-100' :
                log.type === 'system'    ? 'bg-[#39ff14]/5 border-[#39ff14]/30 text-green-100' :
                log.type === 'network'   ? 'bg-purple-500/10 border-purple-500/30 text-purple-200' :
                log.type === 'predict'   ? 'bg-blue-500/10 border-blue-500/30 text-blue-200' :
                                           'bg-slate-800/50 border-slate-700 text-slate-300'
              }`}
            >
              <span className="opacity-50 text-[8px] tracking-wider">{log.time}</span>
              <span className="leading-relaxed text-[11px]">{log.msg}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {logs.length === 0 && (
          <div className="text-slate-600 italic text-center mt-6 p-4 border border-slate-800 border-dashed rounded-lg">
            Simulation paused.
          </div>
        )}
      </div>
    </div>
  )
}

export default LogPanel
