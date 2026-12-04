import { useEffect, useMemo, useState } from 'react'

const targets = [
  { id: 'title', label: '主标题', selector: '.visual-title img' },
  { id: 'scene', label: '角色场景', selector: '.scene-group .hero-scene' },
  { id: 'red-bird', label: '红色小鸟', selector: '.scene-group .bird-red' },
  { id: 'green-bird', label: '绿色小鸟', selector: '.scene-group .bird-green' },
  { id: 'offer', label: 'Offer', selector: '.scene-group .offer' },
  { id: 'exclamation', label: '感叹号', selector: '.scene-group .exclamation-image-pop' },
  { id: 'orange-line', label: '橙色飘带', selector: '.scene-group .motion-line-warm' },
  { id: 'blue-line', label: '蓝色飘带', selector: '.scene-group .motion-line-blue' },
]

const measureTargets = () => targets.flatMap(target => {
  const element = document.querySelector(target.selector)
  if (!element) return []
  const rect = element.getBoundingClientRect()
  return [{
    ...target,
    left: rect.left,
    top: rect.top,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height,
    centerX: rect.left + rect.width / 2,
    centerY: rect.top + rect.height / 2,
  }]
})

export default function MeasureMode() {
  const [enabled, setEnabled] = useState(false)
  const [rects, setRects] = useState([])
  const [selected, setSelected] = useState([])

  useEffect(() => {
    const handleKey = event => {
      if (event.key.toLowerCase() === 'm' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const tag = document.activeElement?.tagName
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') setEnabled(value => !value)
      }
      if (event.key === 'Escape') setSelected([])
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('measure-mode-active', enabled)
    if (!enabled) {
      setRects([])
      setSelected([])
      return undefined
    }

    const update = () => setRects(measureTargets())
    update()
    const timer = window.setInterval(update, 100)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      document.body.classList.remove('measure-mode-active')
      window.clearInterval(timer)
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [enabled])

  const pair = useMemo(() => {
    if (selected.length !== 2) return null
    const first = rects.find(rect => rect.id === selected[0])
    const second = rects.find(rect => rect.id === selected[1])
    if (!first || !second) return null
    const horizontal = first.right < second.left
      ? second.left - first.right
      : second.right < first.left ? first.left - second.right : 0
    const vertical = first.bottom < second.top
      ? second.top - first.bottom
      : second.bottom < first.top ? first.top - second.bottom : 0
    return {
      first,
      second,
      horizontal,
      vertical,
      center: Math.hypot(second.centerX - first.centerX, second.centerY - first.centerY),
      midX: (first.centerX + second.centerX) / 2,
      midY: (first.centerY + second.centerY) / 2,
    }
  }, [rects, selected])

  const selectTarget = id => setSelected(current => {
    if (current.length >= 2 || current.includes(id)) return [id]
    return [...current, id]
  })

  return <>
    <button
      className={`measure-toggle${enabled ? ' is-active' : ''}`}
      type="button"
      aria-pressed={enabled}
      onClick={() => setEnabled(value => !value)}
    >
      <span className="measure-toggle-dot"/>
      {enabled ? '退出测量' : '测量模式'}
      <kbd>M</kbd>
    </button>

    {enabled && <div className="measure-overlay" aria-label="图片测量模式">
      <div className="measure-help">依次点击两张图片查看距离 · ESC 清空</div>
      <svg className="measure-lines" aria-hidden="true">
        {pair && <>
          <line x1={pair.first.centerX} y1={pair.first.centerY} x2={pair.second.centerX} y2={pair.second.centerY}/>
          <circle cx={pair.first.centerX} cy={pair.first.centerY} r="4"/>
          <circle cx={pair.second.centerX} cy={pair.second.centerY} r="4"/>
        </>}
      </svg>

      {rects.map(rect => <button
        key={rect.id}
        type="button"
        className={`measure-box${selected.includes(rect.id) ? ' is-selected' : ''}`}
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
        onClick={() => selectTarget(rect.id)}
        aria-label={`选择${rect.label}`}
      >
        <span>{rect.label} · {Math.round(rect.width)}×{Math.round(rect.height)}px</span>
        <i/>
      </button>)}

      {pair && <div className="measure-result" style={{ left: pair.midX, top: pair.midY }}>
        <b>{pair.first.label} ↔ {pair.second.label}</b>
        <span>横向 {Math.round(pair.horizontal)}px</span>
        <span>纵向 {Math.round(pair.vertical)}px</span>
        <span>中心 {Math.round(pair.center)}px</span>
      </div>}
    </div>}
  </>
}
