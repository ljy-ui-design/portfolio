import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export default function AnimatedContent({
  children, distance = 70, direction = 'vertical', reverse = false,
  duration = .85, ease = 'power3.out', initialOpacity = 0,
  animateOpacity = true, scale = 1, blur = 0, rotate = 0, tilt = 0,
  threshold = .12, delay = 0, stagger = 0, staggerFrom = 'start',
  trigger = 'scroll', once = true, className = '', style, ...props
}) {
  const ref = useRef(null)

  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) { el.style.visibility = 'visible'; return }

    const ctx = gsap.context(() => {
      const targets = stagger > 0 && el.children.length ? [...el.children] : [el]
      const horizontal = direction === 'horizontal'
      const axis = horizontal ? 'x' : 'y'
      const sign = reverse ? -1 : 1
      const from = {
        [axis]: distance * sign,
        opacity: animateOpacity ? initialOpacity : 1,
        scale
      }
      const to = {
        [axis]: 0, opacity: 1, scale: 1, duration, ease, delay,
        stagger: stagger > 0 ? { each: stagger, from: staggerFrom } : 0,
        clearProps: 'transform,filter'
      }
      if (blur) { from.filter = `blur(${blur}px)`; to.filter = 'blur(0px)' }
      if (rotate) { from.rotation = rotate * sign; to.rotation = 0 }
      if (tilt) {
        const tiltAxis = horizontal ? 'rotationY' : 'rotationX'
        from[tiltAxis] = tilt * sign
        from.transformPerspective = 900
        to[tiltAxis] = 0
      }
      gsap.set(el, { visibility: 'visible' })
      const animation = gsap.fromTo(targets, from, { ...to, paused: trigger !== 'mount' })
      if (trigger === 'mount') { animation.play(); return }
      ScrollTrigger.create({
        trigger: el,
        start: `top ${(1 - threshold) * 100}%`,
        once,
        onEnter: () => animation.play(),
        onLeaveBack: once ? undefined : () => animation.reverse()
      })
    }, el)
    return () => ctx.revert()
  }, [distance, direction, reverse, duration, ease, initialOpacity, animateOpacity, scale, blur, rotate, tilt, threshold, delay, stagger, staggerFrom, trigger, once])

  return <div ref={ref} className={className} style={{ visibility: 'hidden', ...style }} {...props}>{children}</div>
}
