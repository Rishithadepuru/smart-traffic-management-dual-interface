import { useState, useEffect, useRef } from 'react'

const MockVideoFeed = ({ road, isIncomingActive, isOutgoingActive }) => {
  const boxesRef = useRef([])
  const [boxes, setBoxes] = useState([])

  const split = road?.split || {
    coming: { bike: 0, car: 2, bus: 0, truck: 0, total: 2 },
    going:  { bike: 0, car: 2, bus: 0, truck: 0, total: 2 },
  }

  useEffect(() => {
    const generateBoxes = (count, emoji, side, limit = 5) => {
      const isComing = side === 'coming'
      const leftBase = isComing ? 2 : 56
      return Array.from({ length: Math.min(count, limit) }).map((_, i) => ({
        id:     `${road.id}-${side}-${emoji}-${i}`,
        emoji,
        label:  emoji === '🚗' ? 'CAR' : emoji === '🏍️' ? 'BIKE' : emoji === '🚌' ? 'BUS' : 'TRUCK',
        top:    5 + Math.random() * 70,
        left:   leftBase + Math.random() * 30,
        width:  10 + Math.random() * 5,
        height: 10 + Math.random() * 8,
        side,
        speed:  0.15 + Math.random() * 0.15,
      }))
    }

    const newBoxes = [
      ...generateBoxes(split.coming.car,   '🚗', 'coming', 4),
      ...generateBoxes(split.coming.bike,  '🏍️', 'coming', 2),
      ...generateBoxes(split.coming.bus,   '🚌', 'coming', 1),
      ...generateBoxes(split.coming.truck, '🚚', 'coming', 1),
      ...generateBoxes(split.going.car,    '🚗', 'going',  4),
      ...generateBoxes(split.going.bike,   '🏍️', 'going',  2),
      ...generateBoxes(split.going.bus,    '🚌', 'going',  1),
      ...generateBoxes(split.going.truck,  '🚚', 'going',  1),
    ]
    setBoxes(newBoxes)
    boxesRef.current = newBoxes
  }, [road])

  useEffect(() => {
    if (!isIncomingActive && !isOutgoingActive) return
    let frame
    const updateBoxes = () => {
      boxesRef.current.forEach(box => {
        const el = document.getElementById(box.id)
        if (!el) return
        if (box.side === 'coming' && isIncomingActive) {
          box.top += box.speed
          if (box.top > 105) box.top = -10
          el.style.top = `${box.top}%`
        } else if (box.side === 'going' && isOutgoingActive) {
          box.top -= box.speed
          if (box.top < -10) box.top = 105
          el.style.top = `${box.top}%`
        }
      })
      frame = requestAnimationFrame(updateBoxes)
    }
    frame = requestAnimationFrame(updateBoxes)
    return () => cancelAnimationFrame(frame)
  }, [isIncomingActive, isOutgoingActive])

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0a0a0c]">
      {/* Glowing Centre Divider */}
      <div className="absolute top-0 bottom-0 left-[50%] w-[4px] bg-[#00f3ff] shadow-[0_0_15px_#00f3ff,0_0_30px_#00f3ff] z-10 border-l-[3px] border-dashed border-white transform -translate-x-1/2 opacity-90" />

      {/* Lane Labels */}
      <div className="absolute top-0 w-full flex justify-between px-2 pt-2 z-20">
        <div className={`flex flex-col items-center px-4 py-1.5 rounded-br-lg backdrop-blur shadow-xl ${isIncomingActive ? 'bg-[#39ff14]/20 border border-[#39ff14] shadow-[0_0_15px_#39ff14]' : 'bg-black/60 border border-[#ff3333]'}`}>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">INCOMING</span>
          <span className="text-xl leading-none mt-1">{isIncomingActive ? '🟢' : '🔴'} ↓</span>
        </div>
        <div className={`flex flex-col items-center px-4 py-1.5 rounded-bl-lg backdrop-blur shadow-xl ${isOutgoingActive ? 'bg-[#39ff14]/20 border border-[#39ff14] shadow-[0_0_15px_#39ff14]' : 'bg-black/60 border border-[#ff3333]'}`}>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">OUTGOING</span>
          <span className="text-xl leading-none mt-1">↑ {isOutgoingActive ? '🟢' : '🔴'}</span>
        </div>
      </div>

      {/* Ambulance */}
      {road?.hasAmbulance && (
        <div className="absolute border-[2px] border-red-500 bg-red-500/20 rounded shadow-[0_0_15px_rgba(239,68,68,0.8)] flex items-center justify-center z-20 animate-pulse"
          style={{ top: '60%', left: '10%', width: '30%', height: '25%' }}>
          <span className="absolute -top-4 w-[110%] -left-[5%] bg-red-500 text-white text-[8px] font-bold px-1 rounded-sm tracking-wider flex items-center justify-between">
            <span>AMBULANCE</span><span>99%</span>
          </span>
          <span className="text-2xl">🚑</span>
        </div>
      )}

      {/* Vehicle Boxes */}
      {boxes.map(box => (
        <div key={box.id} id={box.id}
          className="absolute border-[2px] border-[#39ff14] bg-[#39ff14]/10 rounded shadow-[0_0_8px_rgba(57,255,20,0.5)] flex items-center justify-center"
          style={{ top: `${box.top}%`, left: `${box.left}%`, width: `${box.width}%`, height: `${box.height}%` }}>
          <span className="absolute -top-3 w-[140%] -left-[20%] bg-[#39ff14] text-black text-[7px] font-bold px-1 rounded-sm tracking-widest flex items-center justify-between z-10 scale-90 shadow">
            <span>{box.label}</span>
            <span className="opacity-90">{(Math.random() * 5 + 94).toFixed(0)}%</span>
          </span>
        </div>
      ))}

      {/* Scanner Lines */}
      {isIncomingActive && (
        <div className="absolute inset-y-0 left-0 w-[48%] pointer-events-none overflow-hidden z-0">
          <div className="w-full h-[4px] bg-[#39ff14]/70 shadow-[0_0_15px_#39ff14] absolute scanner-line" />
        </div>
      )}
      {isOutgoingActive && (
        <div className="absolute inset-y-0 right-0 w-[48%] pointer-events-none overflow-hidden z-0">
          <div className="w-full h-[4px] bg-[#39ff14]/70 shadow-[0_0_15px_#39ff14] absolute scanner-line" />
        </div>
      )}
    </div>
  )
}

export default MockVideoFeed
