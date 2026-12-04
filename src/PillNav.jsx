import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './PillNav.css'

const THEMES = {
  light: {
    '--pn-surface': 'rgba(255, 250, 246, .84)',
    '--pn-solid': '#fffaf6',
    '--pn-edge': 'rgba(57, 41, 33, .09)',
    '--pn-rim': 'rgba(255, 255, 255, .96)',
    '--pn-shadow': '0 20px 44px -24px rgba(94, 55, 31, .34), 0 6px 16px -11px rgba(94, 55, 31, .18)',
    '--pn-text': 'rgba(57, 41, 33, .64)',
    '--pn-strong': '#392921',
    '--pn-pill': '#ff7a36',
    '--pn-pill-ink': '#ffffff',
    '--pn-ring': 'rgba(255, 122, 54, .62)',
    '--pn-row-hover': 'rgba(255, 122, 54, .09)',
    '--pn-tile': 'linear-gradient(180deg, rgba(255,255,255,.92) 0%, rgba(255,247,240,.88) 100%)',
    '--pn-tile-rim': 'inset 0 0 0 1px rgba(57,41,33,.07), inset 0 1px 0 #fff, 0 5px 12px -9px rgba(57,41,33,.3)'
  },
  dark: {
    '--pn-surface': 'rgba(38, 35, 46, .72)',
    '--pn-solid': '#26232e',
    '--pn-edge': 'rgba(255,255,255,.08)',
    '--pn-rim': 'rgba(255,255,255,.08)',
    '--pn-shadow': '0 22px 44px -20px rgba(0,0,0,.75)',
    '--pn-text': 'rgba(244,244,245,.64)',
    '--pn-strong': '#f4f4f5',
    '--pn-pill': '#ffffff',
    '--pn-pill-ink': '#121016',
    '--pn-ring': 'rgba(244,244,245,.55)',
    '--pn-row-hover': 'rgba(255,255,255,.06)',
    '--pn-tile': 'linear-gradient(180deg,#3a3644 0%,#27242f 100%)',
    '--pn-tile-rim': 'inset 0 0 0 1px rgba(255,255,255,.07),0 4px 10px -4px rgba(0,0,0,.7)'
  }
}

const SIZES = {
  sm: {'--pn-h':'36px','--pn-pad':'3px','--pn-inner':'30px','--pn-x':'12px','--pn-font':'13px','--pn-gap':'6px','--pn-mark':'24px'},
  md: {'--pn-h':'44px','--pn-pad':'4px','--pn-inner':'36px','--pn-x':'16px','--pn-font':'14px','--pn-gap':'8px','--pn-mark':'30px'},
  lg: {'--pn-h':'54px','--pn-pad':'5px','--pn-inner':'44px','--pn-x':'20px','--pn-font':'14px','--pn-gap':'10px','--pn-mark':'36px'}
}

function PillNav({
  logo,
  logoAlt = 'Logo',
  logoHref = '#',
  brandHref = logoHref,
  brandText,
  items = [],
  defaultActiveIndex = 0,
  activeIndex,
  theme = 'light',
  layout = 'joined',
  itemStyle = 'plain',
  hoverEffect = 'fill',
  indicator = 'dot',
  surface = 'glass',
  size = 'lg',
  highlightColor,
  highlightTextColor,
  barColor,
  textColor,
  collapse = 'auto',
  ariaLabel = '主导航',
  className = ''
}) {
  const rootRef = useRef(null)
  const measureRef = useRef(null)
  const toggleRef = useRef(null)
  const [selected, setSelected] = useState(defaultActiveIndex)
  const [collapsed, setCollapsed] = useState(collapse === 'always')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (Number.isInteger(activeIndex)) setSelected(activeIndex)
  }, [activeIndex])

  const palette = THEMES[theme] || THEMES.light
  const vars = {...palette, ...(SIZES[size] || SIZES.lg)}
  if (surface === 'glass') vars['--pn-blur'] = 'blur(20px) saturate(1.5)'
  if (surface === 'solid') { vars['--pn-surface'] = palette['--pn-solid']; vars['--pn-blur'] = 'none' }
  if (surface === 'none') { vars['--pn-surface'] = 'transparent'; vars['--pn-shadow'] = 'none'; vars['--pn-edge'] = 'transparent'; vars['--pn-rim'] = 'transparent'; vars['--pn-blur'] = 'none' }
  if (highlightColor) vars['--pn-pill'] = highlightColor
  if (highlightTextColor) vars['--pn-pill-ink'] = highlightTextColor
  if (barColor) vars['--pn-surface'] = barColor
  if (textColor) { vars['--pn-strong'] = textColor; vars['--pn-text'] = textColor }

  const evaluate = () => {
    if (collapse === 'always' || collapse === 'never') {
      setCollapsed(collapse === 'always')
      return
    }
    const root = rootRef.current
    const measure = measureRef.current
    if (!root || !measure || !root.parentElement) return
    setCollapsed(measure.offsetWidth > root.parentElement.clientWidth)
  }

  useLayoutEffect(() => {
    evaluate()
    const observer = new ResizeObserver(evaluate)
    if (rootRef.current?.parentElement) observer.observe(rootRef.current.parentElement)
    if (measureRef.current) observer.observe(measureRef.current)
    return () => observer.disconnect()
  }, [collapse, items.length, size, brandText])

  useEffect(() => {
    if (!collapsed) setOpen(false)
  }, [collapsed])

  useEffect(() => {
    if (!open) return undefined
    const outside = event => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const escape = event => {
      if (event.key === 'Escape') { setOpen(false); toggleRef.current?.focus() }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const navItem = (item, index, mobile = false) => {
    const current = index === selected
    const content = <>{item.icon}<span>{item.label}</span></>
    const props = {
      className: mobile ? 'pill-nav__row' : 'pill-nav__item',
      'aria-current': current ? 'page' : undefined,
      'aria-label': item.ariaLabel,
      onClick: () => { setSelected(index); setOpen(false) }
    }
    return item.href ? <a href={item.href} {...props}>{mobile ? content : <><span className="pill-nav__fill" aria-hidden="true"/><span className="pill-nav__face">{content}</span><span className="pill-nav__face-alt" aria-hidden="true">{content}</span>{indicator === 'dot' && current && <i className="pill-nav__dot"/>}</>}</a> : <button type="button" {...props}>{content}</button>
  }

  const logoBlock = <>
    {logo && <a href={logoHref} className="pill-nav__logo-link" aria-label={logoAlt}><span className="pill-nav__mark">{typeof logo === 'string' ? <img src={logo} alt=""/> : logo}</span></a>}
    {brandText && <a href={brandHref} className="pill-nav__brand">{brandText}</a>}
  </>

  return <nav
    ref={rootRef}
    className={`pill-nav pill-nav__surface ${className}`.trim()}
    data-layout={layout}
    data-items={itemStyle}
    data-effect={hoverEffect}
    data-collapsed={collapsed ? '' : undefined}
    data-open={open ? '' : undefined}
    style={vars}
    aria-label={ariaLabel}
  >
    <div className="pill-nav__identity">{logoBlock}</div>

    {!collapsed && <div className="pill-nav__bar"><ul className="pill-nav__list">{items.map((item,index) => <li className="pill-nav__slot" key={`${item.label}-${index}`}>{navItem(item,index)}</li>)}</ul></div>}

    {collapsed && <button ref={toggleRef} className="pill-nav__toggle" type="button" aria-expanded={open} aria-label={open ? '关闭菜单' : '打开菜单'} onClick={() => setOpen(value => !value)}><span className="pill-nav__burger"><span className="pill-nav__line pill-nav__line--top"/><span className="pill-nav__line pill-nav__line--bottom"/></span></button>}

    {collapsed && <div className="pill-nav__panel" aria-hidden={!open}><ul className="pill-nav__menu">{items.map((item,index) => <li key={`${item.label}-${index}`}>{navItem(item,index,true)}</li>)}</ul></div>}
    <span className="pill-nav__rim" aria-hidden="true"/>

    <div ref={measureRef} className="pill-nav__measure" aria-hidden="true"><div className="pill-nav__identity pill-nav__identity--measure">{logoBlock}</div><div className="pill-nav__bar"><ul className="pill-nav__list">{items.map((item,index)=><li className="pill-nav__slot" key={`${item.label}-${index}`}><span className="pill-nav__item"><span className="pill-nav__face">{item.label}</span></span></li>)}</ul></div></div>
  </nav>
}

export default PillNav
