import { motion, AnimatePresence } from 'framer-motion'

const TREND_CONFIG = {
  rising:  { color: '#ff6600', icon: '📈', label: 'Rising',  glow: 'rgba(255,102,0,0.4)' },
  falling: { color: '#39ff14', icon: '📉', label: 'Falling', glow: 'rgba(57,255,20,0.4)' },
  stable:  { color: '#00f3ff', icon: '📊', label: 'Stable',  glow: 'rgba(0,243,255,0.4)' },
}

const PredictionBar = ({ pred, maxQ, index }) => {
  const fillPct   = Math.min(100, maxQ > 0 ? (pred.predicted_avg_queue / maxQ) * 100 : 0)
  const trend     = TREND_CONFIG[pred.trend] || TREND_CONFIG.stable
  const confColor = pred.confidence >= 80 ? '#39ff14' : pred.confidence >= 60 ? '#ffcc00' : '#ff6600'

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className="flex items-center gap-3 bg-[#0a0a0c] border border-[#1f1f2e] rounded-lg px-3 py-2.5 group hover:border-[#2a2a3a] transition-colors"
    >
      {/* Cycle label */}
      <div className="flex flex-col items-center min-w-[36px]">
        <div className="text-[8px] text-slate-600 uppercase tracking-wider">T+{index + 1}</div>
        <div className="text-[11px] font-black font-mono text-white">C{pred.cycle}</div>
      </div>

      {/* Bar */}
      <div className="flex-1 h-2 bg-[#1a1a24] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${fillPct}%` }}
          transition={{ type: 'spring', stiffness: 80, delay: index * 0.07 }}
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${trend.color}aa, ${trend.color})`,
            boxShadow:  `0 0 6px ${trend.glow}`,
          }}
        />
      </div>

      {/* Queue Value */}
      <div className="min-w-[48px] text-right">
        <span className="text-[12px] font-black font-mono" style={{ color: trend.color }}>
          {pred.predicted_avg_queue.toFixed(1)}
        </span>
        <span className="text-[8px] text-slate-600 ml-0.5">avg</span>
      </div>

      {/* Trend icon */}
      <span className="text-sm">{trend.icon}</span>

      {/* Confidence */}
      <div className="flex flex-col items-end min-w-[36px]">
        <div className="text-[8px] text-slate-600 uppercase">Conf.</div>
        <div className="text-[10px] font-bold font-mono" style={{ color: confColor }}>
          {pred.confidence}%
        </div>
      </div>
    </motion.div>
  )
}

const PredictionPanel = ({ predictions, currentTick, isSimulating }) => {
  if (!isSimulating || predictions.length === 0) {
    return (
      <div className="glass-panel p-5 rounded-xl border-[#2a2a3a]">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 bg-blue-500/15 border border-blue-500/30 rounded-lg">
            <span className="text-base">🔮</span>
          </div>
          <div>
            <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">AI Prediction Engine</h2>
            <p className="text-[9px] text-blue-400 font-mono">Next 5-cycle forecast · EWMA + Trend</p>
          </div>
          <span className="ml-auto text-[9px] px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 uppercase tracking-wider">
            {isSimulating ? 'Collecting Data...' : 'Standby'}
          </span>
        </div>
        <div className="text-slate-600 italic text-center p-6 border border-dashed border-[#2a2a3a] rounded-lg text-[11px]">
          {isSimulating
            ? 'Collecting baseline data — predictions available after 3+ simulation ticks.'
            : 'Start simulation to activate predictive AI forecasting.'}
        </div>
      </div>
    )
  }

  const trend    = predictions[0]?.trend || 'stable'
  const trendCfg = TREND_CONFIG[trend] || TREND_CONFIG.stable
  const maxQ     = Math.max(1, ...predictions.map(p => p.predicted_avg_queue))
  const avgConf  = Math.round(predictions.reduce((s, p) => s + p.confidence, 0) / predictions.length)

  return (
    <div className="glass-panel p-5 rounded-xl border-[#2a2a3a]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-500/15 border border-blue-500/30 rounded-lg shadow-[0_0_8px_rgba(59,130,246,0.3)]">
            <span className="text-base">🔮</span>
          </div>
          <div>
            <h2 className="text-[11px] font-black text-white uppercase tracking-[0.2em]">AI Prediction Active</h2>
            <p className="text-[9px] text-blue-400 font-mono">EWMA · Moving Average · Trend Extrapolation</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse shadow-[0_0_6px_rgba(59,130,246,0.8)]" />
          <span className="text-[9px] text-blue-400 font-mono uppercase tracking-widest">Live Forecast</span>
        </div>
      </div>

      {/* Trend Summary Pill */}
      <div className="flex items-center justify-between mb-4 bg-[#0a0a0c] border border-[#1f1f2e] rounded-lg px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xl">{trendCfg.icon}</span>
          <div>
            <div className="text-[9px] text-slate-500 uppercase tracking-wider">Predicted Trend</div>
            <div className="text-[13px] font-black uppercase tracking-widest" style={{ color: trendCfg.color, textShadow: `0 0 10px ${trendCfg.glow}` }}>
              {trendCfg.label}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[9px] text-slate-500 uppercase tracking-wider">Avg Confidence</div>
          <div className="text-[14px] font-black font-mono" style={{ color: avgConf >= 75 ? '#39ff14' : avgConf >= 55 ? '#ffcc00' : '#ff6600' }}>
            {avgConf}%
          </div>
        </div>
        <div className="text-right">
          <div className="text-[9px] text-slate-500 uppercase tracking-wider">Base Cycle</div>
          <div className="text-[13px] font-black font-mono text-[#00f3ff]">T{currentTick}</div>
        </div>
      </div>

      {/* Prediction Bars */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {predictions.map((pred, i) => (
            <PredictionBar key={pred.cycle} pred={pred} maxQ={maxQ} index={i} />
          ))}
        </AnimatePresence>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-[#1f1f2e]">
        <span className="text-[8px] text-slate-600 uppercase tracking-wider">Legend:</span>
        {Object.values(TREND_CONFIG).map(cfg => (
          <div key={cfg.label} className="flex items-center gap-1">
            <span className="text-[10px]">{cfg.icon}</span>
            <span className="text-[8px] font-mono uppercase" style={{ color: cfg.color }}>{cfg.label}</span>
          </div>
        ))}
        <div className="ml-auto text-[8px] text-slate-700 font-mono italic">next {predictions.length} cycles</div>
      </div>
    </div>
  )
}

export default PredictionPanel
