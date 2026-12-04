import React, { useEffect, useRef, useState } from 'react'
import { publicAsset } from './sitePaths'

const DESKTOP_COVER = publicAsset('assets/loading/portfolio-cover.png')
const DESKTOP_FRAME = publicAsset('assets/loading/plush-computer.png')
const MOBILE_COVER = publicAsset('assets/loading/portfolio-cover-mobile.png')
const MOBILE_FRAME = publicAsset('assets/loading/plush-phone.png')
const HERO_IMAGES = [
  publicAsset('assets/hero/title.png'),
  publicAsset('assets/hero/person.png'),
  publicAsset('assets/hero/mobile/scene.png'),
  publicAsset('assets/hero/hero-background.png'),
]

function preloadImage(src) {
  return new Promise(resolve => {
    const image = new Image()
    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      window.clearTimeout(timeout)
      resolve()
    }
    const timeout = window.setTimeout(finish, 6000)
    image.onload = finish
    image.onerror = finish
    image.src = src
    if (image.complete) finish()
  })
}

export default function PortfolioIntro({ onFinish }) {
  const isMobile = useRef(window.matchMedia('(max-width: 700px)').matches).current
  const cover = isMobile ? MOBILE_COVER : DESKTOP_COVER
  const frameImage = isMobile ? MOBILE_FRAME : DESKTOP_FRAME
  const [progress, setProgress] = useState(0)
  const [visualReady, setVisualReady] = useState(false)
  const [phase, setPhase] = useState('loading')
  const phaseRef = useRef('loading')
  const finishedRef = useRef(false)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [])

  useEffect(() => {
    let active = true
    let timer
    let frame
    let visualStartedAt = null
    let resourcesDone = false
    const fontReady = document.fonts?.ready?.catch(() => {}) ?? Promise.resolve()
    const images = [cover, frameImage, ...HERO_IMAGES].map(preloadImage)
    const resources = [...images, fontReady]
    let loaded = 0

    Promise.all(images.slice(0, 2)).then(() => {
      if (!active) return
      visualStartedAt = performance.now()
      setVisualReady(true)
    })

    Promise.all(resources.map(resource => Promise.resolve(resource).then(() => {
      if (!active) return
      loaded += 1
    }))).then(() => {
      resourcesDone = true
    })

    const updateProgress = () => {
      if (!active || phaseRef.current !== 'loading') return
      if (visualStartedAt !== null) {
        const elapsed = performance.now() - visualStartedAt
        const revealProgress = Math.min(100, elapsed / 1100 * 100)
        const loadedProgress = loaded / resources.length * 100
        setProgress(previous => Math.max(previous, Math.round(Math.min(revealProgress, loadedProgress))))
        if (resourcesDone && elapsed >= 1100) {
          setProgress(100)
          timer = window.setTimeout(() => {
            if (!active || phaseRef.current !== 'loading') return
            phaseRef.current = 'ready'
            setPhase('ready')
          }, 220)
          return
        }
      }
      frame = window.requestAnimationFrame(updateProgress)
    }
    frame = window.requestAnimationFrame(updateProgress)

    return () => {
      active = false
      window.clearTimeout(timer)
      window.cancelAnimationFrame(frame)
    }
  }, [cover, frameImage])

  useEffect(() => {
    if (phase !== 'ready') return undefined
    const timer = window.setTimeout(() => {
      phaseRef.current = 'finishing'
      setPhase('finishing')
    }, 140)
    return () => window.clearTimeout(timer)
  }, [phase])

  const finish = () => {
    if (finishedRef.current) return
    finishedRef.current = true
    onFinish()
  }

  useEffect(() => {
    if (phase !== 'finishing') return undefined
    const timer = window.setTimeout(finish, 250)
    return () => window.clearTimeout(timer)
  }, [phase])

  return <div className={`portfolio-intro portfolio-intro--${phase}${isMobile ? ' portfolio-intro--mobile' : ''}${visualReady ? ' portfolio-intro--visual-ready' : ''}`} role="status" aria-live="polite" aria-label={`作品集加载中，${progress}%`}>
    <div className="portfolio-intro__center">
      <div className="portfolio-intro__computer">
        <div className="portfolio-intro__screen">
          <img src={cover} alt="作品集封面" style={{ '--intro-blur': `${(1 - progress / 100) * 14}px` }} />
          <div className={`portfolio-intro__screen-loading${progress === 100 ? ' is-complete' : ''}`} aria-hidden="true">
            <span className="portfolio-intro__spinner" />
            <span>LOADING</span>
          </div>
        </div>
        <img className="portfolio-intro__computer-image" src={frameImage} alt="" />
      </div>
      <div className="portfolio-intro__progress" aria-hidden="true">
        <div className="portfolio-intro__progress-meta"><span>正在打开作品集</span><span>{progress}%</span></div>
        <div className="portfolio-intro__progress-track"><span style={{ width: `${progress}%` }} /></div>
      </div>
    </div>
  </div>
}
