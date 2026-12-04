import { useEffect, useRef } from 'react'
import './TiltedCard.css'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const length = value => typeof value === 'number' ? `${value}px` : value

export const TiltedCardLayer = ({ depth = 20, className = '', style, children }) => (
  <div className={`tilted-card__layer ${className}`.trim()} style={{ '--tc-depth': depth, ...style }}>{children}</div>
)

export default function TiltedCard({ children, altText = 'Tilted card', containerWidth = '100%', containerHeight = '100%', imageWidth = '100%', imageHeight = '100%', rotateAmplitude = 8, scaleOnHover = 1.025, perspective = 900, smoothness = 0.7, glare = 0.12, shadow = 0.16, parallax = 0.45, reverse = false, interactionArea = null, onActivate, className = '', style }) {
  const figureRef = useRef(null)
  const bodyRef = useRef(null)
  const frameRef = useRef(0)
  const stateRef = useRef({ x: 0, y: 0, tx: 0, ty: 0, active: false })

  useEffect(() => {
    const figure = figureRef.current
    const body = bodyRef.current
    if (!figure || !body) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const state = stateRef.current
    const render = () => {
      const ease = reduced ? 1 : Math.max(.08, 1 - smoothness) * .24
      state.x += (state.tx - state.x) * ease
      state.y += (state.ty - state.y) * ease
      const sign = reverse ? -1 : 1
      const rx = -state.y * rotateAmplitude * sign
      const ry = state.x * rotateAmplitude * sign
      body.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(${state.active ? scaleOnHover : 1})`
      body.style.setProperty('--tc-px', (state.x * parallax).toFixed(3))
      body.style.setProperty('--tc-py', (state.y * parallax).toFixed(3))
      body.style.setProperty('--tc-gx', `${50 + state.x * 40}%`)
      body.style.setProperty('--tc-gy', `${50 + state.y * 40}%`)
      body.style.setProperty('--tc-glare', state.active ? glare : 0)
      body.style.setProperty('--tc-shadow', state.active ? shadow : 0)
      if (Math.abs(state.tx - state.x) + Math.abs(state.ty - state.y) > .002) frameRef.current = requestAnimationFrame(render)
      else frameRef.current = 0
    }
    const wake = () => { if (!frameRef.current) frameRef.current = requestAnimationFrame(render) }
    const leave = () => {
      state.tx = 0
      state.ty = 0
      state.active = false
      figure.removeAttribute('data-active')
      wake()
    }
    const move = event => {
      const rect = figure.getBoundingClientRect()
      const area = interactionArea ? {
        left: rect.left + rect.width * clamp(interactionArea.left ?? 0, 0, 1),
        top: rect.top + rect.height * clamp(interactionArea.top ?? 0, 0, 1),
        width: rect.width * clamp(interactionArea.width ?? 1, 0.01, 1),
        height: rect.height * clamp(interactionArea.height ?? 1, 0.01, 1)
      } : rect
      if (event.clientX < area.left || event.clientX > area.left + area.width || event.clientY < area.top || event.clientY > area.top + area.height) {
        leave()
        return
      }
      state.tx = clamp((event.clientX - area.left) / area.width * 2 - 1, -1, 1)
      state.ty = clamp((event.clientY - area.top) / area.height * 2 - 1, -1, 1)
      if (!state.active) onActivate?.(true)
      state.active = true
      figure.setAttribute('data-active', '')
      wake()
    }
    figure.addEventListener('pointermove', move)
    figure.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frameRef.current)
      figure.removeAttribute('data-active')
      figure.removeEventListener('pointermove', move)
      figure.removeEventListener('pointerleave', leave)
    }
  }, [rotateAmplitude, scaleOnHover, smoothness, glare, shadow, parallax, reverse, interactionArea?.left, interactionArea?.top, interactionArea?.width, interactionArea?.height, onActivate])

  return <figure ref={figureRef} className={`tilted-card ${className}`.trim()} style={{ width: length(containerWidth), height: length(containerHeight), perspective: length(perspective), ...style }} aria-label={altText}>
    <div ref={bodyRef} className="tilted-card__body" style={{ width: length(imageWidth), height: length(imageHeight) }}>
      <div className="tilted-card__face">{children}<span className="tilted-card__glare" aria-hidden="true" /></div>
    </div>
  </figure>
}
