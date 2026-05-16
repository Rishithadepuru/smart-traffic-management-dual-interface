import { useState } from 'react'

const LoginScreen = ({ onLogin }) => {
  const [username, setUsername]   = useState('')
  const [password, setPassword]   = useState('')
  const [loginError, setLoginError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (username === 'admin' && password === 'traffic123') {
      onLogin()
    } else {
      setLoginError('Access Denied')
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0a0a0c] text-white p-4 relative overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center opacity-5 blur-3xl pointer-events-none">
        <div className="w-96 h-96 bg-[#ff3333] rounded-full" />
      </div>

      <div className="glass-panel p-8 md:p-10 rounded-2xl border border-[#2a2a3a] shadow-[0_0_40px_rgba(0,0,0,0.5)] max-w-md w-full text-center relative z-10">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-[#00f3ff] to-transparent opacity-80" />

        <div className="w-16 h-16 mx-auto mb-5 bg-[#121216] border border-[#2a2a3a] rounded-full flex items-center justify-center shadow-inner">
          <span className="text-3xl">🔒</span>
        </div>

        <h1 className="text-2xl font-black uppercase tracking-[0.2em] text-white drop-shadow-md mb-2">System Login</h1>
        <p className="text-[#ff3333] text-[10px] font-bold tracking-widest uppercase mb-8 bg-red-500/10 inline-block px-3 py-1 rounded border border-red-500/20">
          Authorized Traffic Control Access Only
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-left">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-widest text-[#00f3ff] font-bold ml-1">Operator ID</label>
            <input
              type="text" value={username} onChange={e => setUsername(e.target.value)}
              className="bg-[#0a0a0c] border border-[#2a2a3a] focus:border-[#00f3ff] focus:outline-none focus:ring-1 focus:ring-[#00f3ff] rounded-lg px-4 py-3 text-white placeholder-slate-600 transition-all font-mono text-sm"
              placeholder="Enter Username"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-widest text-[#00f3ff] font-bold ml-1">Passcode</label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="bg-[#0a0a0c] border border-[#2a2a3a] focus:border-[#00f3ff] focus:outline-none focus:ring-1 focus:ring-[#00f3ff] rounded-lg px-4 py-3 text-white placeholder-slate-600 transition-all font-mono tracking-widest text-sm"
              placeholder="••••••••"
            />
          </div>
          {loginError && (
            <div className="bg-[#ff3333]/10 border border-[#ff3333]/30 text-[#ff3333] text-[11px] text-center py-2 rounded uppercase tracking-widest font-bold shadow-[inset_0_0_10px_rgba(255,51,51,0.2)]">
              ⚠️ {loginError}
            </div>
          )}
          <button
            type="submit"
            className="mt-4 w-full bg-[#00f3ff]/10 hover:bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/50 py-3 rounded-lg font-bold tracking-[0.2em] text-xs uppercase transition-all shadow-[0_0_10px_rgba(0,243,255,0.1)] hover:shadow-[0_0_20px_rgba(0,243,255,0.3)]"
          >
            Authenticate
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginScreen
