import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import './CardNav.css'

const THEMES = {
  light: {
    '--cn-panel': 'rgba(255, 250, 246, .86)',
    '--cn-solid': '#fffaf6',
    '--cn-edge': 'rgba(57, 41, 33, .10)',
    '--cn-highlight': 'rgba(255, 255, 255, .96)',
    '--cn-shadow': '0 22px 48px -26px rgba(88, 52, 30, .32), 0 7px 18px -12px rgba(88, 52, 30, .18)',
    '--cn-text': '#392921',
    '--cn-muted': 'rgba(57, 41, 33, .58)',
    '--cn-hover': 'rgba(255, 122, 54, .09)',
    '--cn-ring': 'rgba(255, 122, 54, .65)',
    '--cn-tile': 'linear-gradient(180deg, #ffffff 0%, #fff9f4 100%)',
    '--cn-tile-rim': 'inset 0 0 0 1px rgba(57, 41, 33, .07), inset 0 1px 0 #fff, 0 8px 18px -13px rgba(57, 41, 33, .25)',
    '--cn-cta': '#392921',
    '--cn-cta-ink': '#ffffff'
  },
  dark: {
    '--cn-panel': 'rgba(38, 35, 46, .78)',
    '--cn-solid': '#26232e',
    '--cn-edge': 'rgba(255, 255, 255, .08)',
    '--cn-highlight': 'rgba(255, 255, 255, .08)',
    '--cn-shadow': '0 24px 48px -20px rgba(0, 0, 0, .72)',
    '--cn-text': '#f4f4f5',
    '--cn-muted': 'rgba(244, 244, 245, .56)',
    '--cn-hover': 'rgba(255, 255, 255, .06)',
    '--cn-ring': 'rgba(244, 244, 245, .55)',
    '--cn-tile': 'linear-gradient(180deg, #34303d 0%, #27242f 100%)',
    '--cn-tile-rim': 'inset 0 0 0 1px rgba(255, 255, 255, .06), 0 4px 10px -4px rgba(0, 0, 0, .6)',
    '--cn-cta': '#ffffff',
    '--cn-cta-ink': '#121016'
  }
}

function CardNav({
  logo,
  logoAlt = 'Logo',
  logoHref = '#',
  items = [],
  cta,
  theme = 'light',
  surface = 'glass',
  cardEffect = 'rise',
  cardHeight = 176,
  maxWidth = 1280,
  accentColor,
  menuLabel = true,
  ariaLabel = '主导航',
  className = ''
}) {
  const contentId = useId()
  const rootRef = useRef(null)
  const panelRef = useRef(null)
  const contentRef = useRef(null)
  const menuRef = useRef(null)
  const closeTimer = useRef(null)
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const [contentHeight, setContentHeight] = useState(0)

  const palette = THEMES[theme] || THEMES.light
  const vars = {
    ...palette,
    '--cn-max': `${maxWidth}px`,
    '--cn-card': `${cardHeight}px`,
    '--cn-blur': surface === 'glass' ? 'blur(20px) saturate(1.45)' : 'none'
  }
  if (surface === 'solid') vars['--cn-panel'] = palette['--cn-solid']
  if (accentColor) vars['--cn-cta'] = accentColor

  const updateMeasure = () => {
    if (rootRef.current) setNarrow(rootRef.current.offsetWidth < 560)
    if (contentRef.current) setContentHeight(contentRef.current.offsetHeight)
  }

  useLayoutEffect(() => {
    updateMeasure()
    const observer = new ResizeObserver(updateMeasure)
    if (rootRef.current) observer.observe(rootRef.current)
    if (contentRef.current) observer.observe(contentRef.current)
    return () => observer.disconnect()
  }, [items.length, narrow])

  useEffect(() => {
    window.clearTimeout(closeTimer.current)
    if (open) setShown(true)
    else closeTimer.current = window.setTimeout(() => setShown(false), 520)
    return () => window.clearTimeout(closeTimer.current)
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const outside = event => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const escape = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const Link = ({ target, className: linkClass, children, tabIndex }) => target.href ? (
    <a href={target.href} className={linkClass} tabIndex={tabIndex} aria-label={target.ariaLabel} onClick={() => setOpen(false)}>{children}</a>
  ) : (
    <button type="button" className={linkClass} tabIndex={tabIndex} onClick={event => { target.onClick?.(event); setOpen(false) }}>{children}</button>
  )

  return <div
    ref={rootRef}
    className={`card-nav ${className}`.trim()}
    data-open={open ? '' : undefined}
    data-shown={shown || open ? '' : undefined}
    data-narrow={narrow ? '' : undefined}
    data-effect={cardEffect}
    style={vars}
  >
    <nav
      ref={panelRef}
      className="card-nav__panel"
      aria-label={ariaLabel}
      style={{height: `${60 + (open ? contentHeight : 0)}px`}}
    >
      <div className="card-nav__bar">
        <button ref={menuRef} type="button" className="card-nav__menu" aria-expanded={open} aria-controls={contentId} onClick={() => setOpen(value => !value)}>
          <span className="card-nav__burger" aria-hidden="true"><span className="card-nav__line card-nav__line--top"/><span className="card-nav__line card-nav__line--bottom"/></span>
          {menuLabel && <span className="card-nav__menu-label"><span className="card-nav__word card-nav__word--open">导航</span><span className="card-nav__word card-nav__word--close">关闭</span></span>}
        </button>

        <a href={logoHref} className="card-nav__logo" aria-label={logoAlt} onClick={() => setOpen(false)}>
          {typeof logo === 'string' ? <img src={logo} alt="" draggable={false}/> : logo}
        </a>

        {cta && !narrow && <Link target={cta} className="card-nav__cta">{cta.label}</Link>}
      </div>

      <div ref={contentRef} id={contentId} className="card-nav__content" aria-hidden={!open}>
        <div className="card-nav__cards">
          {items.map((item, index) => <article
            key={`${item.label}-${index}`}
            className="card-nav__card"
            style={{'--cn-index': index, ...(item.bgColor ? {background: item.bgColor, color: item.textColor || '#392921'} : {})}}
          >
            <div className="card-nav__card-head"><span className="card-nav__label">{item.label}</span>{item.description && <p className="card-nav__description">{item.description}</p>}</div>
            <ul className="card-nav__links">{(item.links || []).map((link, linkIndex) => <li key={`${link.label}-${linkIndex}`}><Link target={link} className="card-nav__link" tabIndex={open ? undefined : -1}>
              <span className="card-nav__arrow" aria-hidden="true"><HugeiconsIcon className="card-nav__arrow-icon card-nav__arrow-icon--out" icon={ArrowUpRight01Icon} size={14} strokeWidth={2}/><HugeiconsIcon className="card-nav__arrow-icon card-nav__arrow-icon--in" icon={ArrowUpRight01Icon} size={14} strokeWidth={2}/></span>{link.label}
            </Link></li>)}</ul>
          </article>)}
        </div>
        {cta && narrow && <Link target={cta} className="card-nav__cta card-nav__cta--wide" tabIndex={open ? undefined : -1}>{cta.label}</Link>}
      </div>
      <span className="card-nav__rim" aria-hidden="true"/>
    </nav>
  </div>
}

export default CardNav
