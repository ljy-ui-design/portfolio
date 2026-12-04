import { useEffect, useRef } from 'react'
import './DotGrid.css'

const hexToRgb = hex => {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? value.split('').map(x => x + x).join('') : value
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16))
}

export default function DotGrid({
  baseColor = '#e6cdbb', activeColor = '#ff7a36', dotSize = 3, gap = 24,
  proximity = 140, strength = 1, bounce = .6, returnDuration = .8,
  shockRadius = 300, shockStrength = 5, swell = .8, glow = .5,
  opacity = .55, intro = true, mouseInteraction = true, clickShock = true,
  paused = false, className = '', style
}) {
  const canvasRef = useRef(null)
  const propsRef = useRef({baseColor, activeColor, dotSize, gap, proximity, strength, bounce, returnDuration, shockRadius, shockStrength, swell, glow, opacity, intro, mouseInteraction, clickShock, paused})
  propsRef.current = {baseColor, activeColor, dotSize, gap, proximity, strength, bounce, returnDuration, shockRadius, shockStrength, swell, glow, opacity, intro, mouseInteraction, clickShock, paused}

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dots = []
    const pointer = {x: -9999, y: -9999, inside: false}
    const shocks = []
    let frame = 0
    let started = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(rect.width * ratio))
      canvas.height = Math.max(1, Math.round(rect.height * ratio))
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      dots.length = 0
      const {dotSize: size, gap: spacing} = propsRef.current
      const cell = Math.max(8, size + spacing)
      const cols = Math.ceil(rect.width / cell) + 1
      const rows = Math.ceil(rect.height / cell) + 1
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        const x = col * cell + (row % 2 ? cell / 2 : 0)
        const y = row * cell
        dots.push({x, y, ox: 0, oy: 0, vx: 0, vy: 0})
      }
    }
    const locate = event => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.inside = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= rect.width && pointer.y <= rect.height
    }
    const move = event => { if (propsRef.current.mouseInteraction) locate(event) }
    const leave = () => { pointer.inside = false }
    const down = event => {
      if (!propsRef.current.clickShock) return
      locate(event)
      if (pointer.inside) shocks.push({x: pointer.x, y: pointer.y, time: performance.now()})
    }
    const draw = now => {
      frame = requestAnimationFrame(draw)
      const p = propsRef.current
      if (p.paused) return
      const rect = canvas.getBoundingClientRect()
      ctx.clearRect(0, 0, rect.width, rect.height)
      const base = hexToRgb(p.baseColor), active = hexToRgb(p.activeColor)
      const introScale = p.intro ? Math.min(1, (now - started) / 900) : 1
      for (const dot of dots) {
        let fx = 0, fy = 0, energy = 0
        if (pointer.inside) {
          const dx = dot.x + dot.ox - pointer.x, dy = dot.y + dot.oy - pointer.y
          const distance = Math.hypot(dx, dy)
          if (distance < p.proximity && distance > 0) {
            const force = (1 - distance / p.proximity) * p.strength * 2.5
            fx += dx / distance * force; fy += dy / distance * force; energy = Math.max(energy, 1 - distance / p.proximity)
          }
        }
        shocks.forEach(shock => {
          const age = (now - shock.time) / 1000, front = age * p.shockRadius * 1.8
          const dx = dot.x - shock.x, dy = dot.y - shock.y, distance = Math.hypot(dx, dy)
          const band = Math.max(0, 1 - Math.abs(distance - front) / 45)
          if (band && distance) { fx += dx / distance * band * p.shockStrength; fy += dy / distance * band * p.shockStrength; energy = Math.max(energy, band) }
        })
        dot.vx = (dot.vx + fx - dot.ox * (.055 / p.returnDuration)) * (.78 + p.bounce * .08)
        dot.vy = (dot.vy + fy - dot.oy * (.055 / p.returnDuration)) * (.78 + p.bounce * .08)
        dot.ox += dot.vx; dot.oy += dot.vy
        const mix = Math.min(1, energy * 1.35)
        const color = base.map((value, i) => Math.round(value + (active[i] - value) * mix))
        const radius = p.dotSize / 2 * (1 + p.swell * energy) * introScale
        ctx.beginPath(); ctx.arc(dot.x + dot.ox, dot.y + dot.oy, Math.max(.1, radius), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${color.join(',')},${p.opacity})`
        if (p.glow && energy) { ctx.shadowBlur = 12 * p.glow * energy; ctx.shadowColor = p.activeColor } else ctx.shadowBlur = 0
        ctx.fill()
      }
      while (shocks.length && now - shocks[0].time > 1400) shocks.shift()
    }
    resize()
    const observer = new ResizeObserver(resize); observer.observe(canvas)
    window.addEventListener('pointermove', move, {passive: true}); window.addEventListener('pointerdown', down, {passive: true}); window.addEventListener('blur', leave)
    frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); window.removeEventListener('blur', leave) }
  }, [])

  return <div className={`dot-grid ${className}`.trim()} style={style}><canvas ref={canvasRef} className="dot-grid__canvas"/></div>
}
