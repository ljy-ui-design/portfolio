import React, { useEffect, useRef, useState } from 'react'
import { publicAsset } from './sitePaths'

const DESKTOP_COVER = publicAsset('assets/loading/portfolio-cover.webp')
const DESKTOP_FRAME = publicAsset('assets/loading/plush-computer.webp')
const MOBILE_COVER = publicAsset('assets/loading/portfolio-cover-mobile.png')
const MOBILE_FRAME = publicAsset('assets/loading/plush-phone.webp')
const SHARED_HOME_IMAGES = [
  publicAsset('assets/profile/badge-photo.webp'),
  publicAsset('assets/hero/title.webp'),
]
const DESKTOP_HERO_IMAGES = [
  publicAsset('assets/hero/person.webp'),
  publicAsset('assets/hero/hero-background.webp'),
  publicAsset('assets/hero/red-bird.png'),
  publicAsset('assets/hero/green-bird.png'),
  publicAsset('assets/hero/offer.png'),
  publicAsset('assets/hero/exclamation.png'),
  publicAsset('assets/hero/orange-line.png'),
  publicAsset('assets/hero/blue-line.png'),
]
const MOBILE_HERO_IMAGES = [
  publicAsset('assets/hero/mobile/scene.webp'),
  publicAsset('assets/hero/mobile/background.webp'),
  publicAsset('assets/hero/mobile/red-bird.png'),
  publicAsset('assets/hero/mobile/green-bird.png'),
  publicAsset('assets/hero/mobile/offer-ribbons.webp'),
  publicAsset('assets/hero/mobile/exclamation.png'),
]

function loadImageOnce(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    let settled = false
    const finish = error => {
      if (settled) return
      settled = true
      window.clearTimeout(timeout)
      image.onload = null
      image.onerror = null
      if (error) reject(error)
      else resolve()
    }
    const timeout = window.setTimeout(() => finish(new Error(`Timed out loading ${src}`)), 12000)
    image.onload = async () => {
      if (!image.naturalWidth) return finish(new Error(`Could not load ${src}`))
      try {
        await image.decode?.()
      } catch { /* The decoded image may still be displayable in older browsers. */ }
      finish()
    }
    image.onerror = () => finish(new Error(`Could not load ${src}`))
    image.src = src
    if (image.complete && image.naturalWidth) image.onload()
  })
}

async function preloadImage(src) {
  try {
    await loadImageOnce(src)
  } catch {
    await new Promise(resolve => window.setTimeout(resolve, 400))
    await loadImageOnce(src)
  }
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
    const imageSources = [cover, frameImage, ...SHARED_HOME_IMAGES, ...(isMobile ? MOBILE_HERO_IMAGES : DESKTOP_HERO_IMAGES)]
    const images = imageSources.map(src => preloadImage(src).then(() => {
      if (active) loaded += 1
      return true
    }, () => {
      if (active) loaded += 1
      console.warn(`Image unavailable after retry: ${src}`)
      return false
    }))
    const resources = [...images, fontReady]
    let loaded = 0

    Promise.all(images.slice(0, 2)).then(() => {
      if (!active) return
      visualStartedAt = performance.now()
      setVisualReady(true)
    })

    Promise.all(resources).then(async () => {
      if (!active) return
      loaded += 1
      await new Promise(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)))
      if (!active) return
      resourcesDone = true
    })

    const updateProgress = () => {
      if (!active || phaseRef.current !== 'loading') return
      if (visualStartedAt !== null) {
        const elapsed = performance.now() - visualStartedAt
        const revealProgress = Math.min(95, elapsed / 1500 * 95)
        const loadedProgress = loaded / resources.length * 95
        setProgress(previous => Math.max(previous, Math.round(Math.min(revealProgress, loadedProgress))))
        if (resourcesDone && elapsed >= 1500) {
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
  }, [cover, frameImage, isMobile])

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
