const generateInitialHistory = () => {
  const history = []
  const today = new Date()
  const getExpectedLevel = (dayName) => {
    if (['Saturday', 'Sunday'].includes(dayName)) return 'High'
    if (['Monday', 'Thursday', 'Friday'].includes(dayName)) return 'Medium'
    return 'Low'
  }
  for (let i = 6; i >= 1; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const dayName = d.toLocaleDateString('en-US', { weekday: 'long' })
    const level   = getExpectedLevel(dayName)
    let count = level === 'High' ? Math.floor(Math.random() * 800 + 2500)
              : level === 'Medium' ? Math.floor(Math.random() * 800 + 1500)
              : Math.floor(Math.random() * 500 + 800)
    history.push({ date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), day: dayName, count, level })
  }
  const d = new Date()
  const dayName = d.toLocaleDateString('en-US', { weekday: 'long' })
  const level   = getExpectedLevel(dayName)
  let startToday = level === 'High' ? Math.floor(Math.random() * 500 + 1500)
                 : level === 'Medium' ? Math.floor(Math.random() * 500 + 800)
                 : Math.floor(Math.random() * 300 + 300)
  history.push({ date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), day: dayName, count: startToday, level, isToday: true })
  return history
}

export { generateInitialHistory }

const HistoryTable = ({ history }) => {
  const pastDays = history.filter(d => !d.isToday)
  const max = pastDays.length ? pastDays.reduce((p, c) => p.count > c.count ? p : c) : null
  const min = pastDays.length ? pastDays.reduce((p, c) => p.count < c.count ? p : c) : null

  return (
    <div className="lg:col-span-12 glass-panel p-5 rounded-xl border-[#2a2a3a] mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
        <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
          <span>📅</span> 7-Day Traffic History
        </h2>
        {max && min && (
          <div className="text-[10px] text-slate-300 bg-[#0a0a0c] px-4 py-2 rounded-lg border border-[#1f1f2e] flex items-center gap-2 tracking-wide font-medium shadow-inner">
            <span className="text-[#39ff14] text-xs leading-none">✨</span>
            <span className="text-[#00f3ff] opacity-80 uppercase tracking-widest mr-1 text-[9px]">AI Pattern:</span>
            Peak traffic on {max.day}. Lowest traffic on {min.day}.
          </div>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg border border-[#2a2a3a]">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-[#121216] text-[10px] uppercase text-slate-500 tracking-wider">
            <tr>
              <th className="px-5 py-4 border-b border-[#2a2a3a]">Date</th>
              <th className="px-5 py-4 border-b border-[#2a2a3a]">Day</th>
              <th className="px-5 py-4 border-b border-[#2a2a3a]">Traffic Level</th>
              <th className="px-5 py-4 border-b border-[#2a2a3a]">Total Vehicles</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f1f2e] bg-[#0a0a0c]">
            {history.map((record, idx) => (
              <tr key={idx} className={record.isToday ? 'bg-[#39ff14]/10 shadow-[inset_4px_0_0_#39ff14]' : 'hover:bg-[#121216] transition-colors'}>
                <td className="px-5 py-3 font-mono text-[#00f3ff]">{record.date}</td>
                <td className="px-5 py-3 font-bold text-white">
                  {record.day}
                  {record.isToday && <span className="text-[9px] text-[#39ff14] ml-2 uppercase tracking-widest border border-[#39ff14]/30 bg-[#39ff14]/10 px-1.5 py-0.5 rounded">Today</span>}
                </td>
                <td className="px-5 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    record.level === 'High'   ? 'text-red-400 bg-red-400/10' :
                    record.level === 'Medium' ? 'text-yellow-400 bg-yellow-400/10' :
                                               'text-blue-400 bg-blue-400/10'}`}>
                    {record.level}
                  </span>
                </td>
                <td className="px-5 py-3 font-mono font-black text-white">{record.count.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default HistoryTable
