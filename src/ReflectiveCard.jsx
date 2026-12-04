import { memo, useEffect, useRef } from 'react'
import './ReflectiveCard.css'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

function ReflectiveCard({ children, tint = '#ffd99a', metalness = .72, roughness = .42, shine = .72, glare = .34, enableTilt = true, tiltStrength = 8, radius = 30, className = '', style }) {
  const rootRef = useRef(null)
  const frameRef = useRef(0)
  const targetRef = useRef({ x: 0, y: 0, active: 0 })
  const currentRef = useRef({ x: 0, y: 0, active: 0 })

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const target = targetRef.current
    const current = currentRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const paint = () => {
      current.x += (target.x - current.x) * .12
      current.y += (target.y - current.y) * .12
      current.active += (target.active - current.active) * .12
      root.style.setProperty('--rc-x', current.x.toFixed(3))
      root.style.setProperty('--rc-y', current.y.toFixed(3))
      root.style.setProperty('--rc-active', current.active.toFixed(3))
      root.style.setProperty('--rc-rotate-x', `${enableTilt ? -current.y * tiltStrength : 0}deg`)
      root.style.setProperty('--rc-rotate-y', `${enableTilt ? current.x * tiltStrength : 0}deg`)
      if (Math.abs(target.x-current.x)+Math.abs(target.y-current.y)+Math.abs(target.active-current.active)>.003) frameRef.current=requestAnimationFrame(paint)
      else frameRef.current=0
    }
    const wake = () => { if (!frameRef.current) frameRef.current=requestAnimationFrame(paint) }
    const move = event => {
      const rect=root.getBoundingClientRect()
      target.x=clamp((event.clientX-rect.left)/rect.width*2-1,-1,1)
      target.y=clamp((event.clientY-rect.top)/rect.height*2-1,-1,1)
      target.active=1
      if (!reduced) wake()
    }
    const leave = () => { target.x=0; target.y=0; target.active=0; wake() }
    root.addEventListener('pointermove',move)
    root.addEventListener('pointerleave',leave)
    return()=>{cancelAnimationFrame(frameRef.current);root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',leave)}
  },[enableTilt,tiltStrength])

  return <div ref={rootRef} className={`reflective-card ${className}`.trim()} style={{'--rc-tint':tint,'--rc-metal':metalness,'--rc-rough':roughness,'--rc-shine':shine,'--rc-glare':glare,'--rc-radius':`${radius}px`,...style}}>
    <div className="reflective-card__body">
      <span className="reflective-card__metal" aria-hidden="true"/>
      <span className="reflective-card__glare" aria-hidden="true"/>
      <div className="reflective-card__content">{children}</div>
      <span className="reflective-card__rim" aria-hidden="true"/>
    </div>
  </div>
}

export default memo(ReflectiveCard)
