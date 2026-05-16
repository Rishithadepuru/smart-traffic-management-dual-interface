import { motion } from 'framer-motion'

const SplashScreen = () => (
  <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-6 relative overflow-hidden">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#0a0a1a] via-[#050505] to-black z-0" />
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="z-10 flex flex-col items-center text-center"
    >
      <div className="w-24 h-24 rounded-2xl bg-[#0a0a0c] border border-[#1f1f2e] shadow-[0_0_30px_rgba(0,243,255,0.4)] flex items-center justify-center mb-8 text-5xl">
        🚥
      </div>
      <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-[#00f3ff] to-[#39ff14] drop-shadow-lg">
        SMART TRAFFIC AI
      </h1>
      <h2 className="text-xs md:text-xl text-slate-400 font-mono tracking-[0.4em] uppercase mb-16">
        Strictly Controlled Intersection Logic
      </h2>
      <div className="flex flex-col items-center gap-4 mt-8 w-64">
        <div className="w-full h-1 bg-[#1a1a24] rounded-full overflow-hidden relative shadow-[0_0_10px_black]">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 4.8, ease: 'easeInOut' }}
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#00f3ff] to-[#39ff14] shadow-[0_0_15px_#39ff14]"
          />
        </div>
        <span className="text-[10px] uppercase tracking-widest font-mono text-[#00f3ff] animate-pulse">
          Establishing Nodes...
        </span>
      </div>
    </motion.div>
  </div>
)

export default SplashScreen
