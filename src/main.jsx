import React, { useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource-variable/nunito'
import '@fontsource-variable/noto-sans-sc'
import { ArrowLeft, ArrowUpRight, FileText, Mail, Phone } from 'lucide-react'
import './styles.css'
import DotGrid from './DotGrid'
import AnimatedContent from './AnimatedContent'
import TiltedCard, { TiltedCardLayer } from './TiltedCard'
import Magnet from './Magnet'
import CircularText from './CircularText'
import PillNav from './PillNav'
import PortfolioIntro from './PortfolioIntro'
import { pageHref, publicAsset } from './sitePaths'

const Lanyard = React.lazy(() => import('./Lanyard'))

const numberedGallery = (folder, count) => Array.from({length: count}, (_, index) => publicAsset(`assets/portfolio/${folder}/${index + 1}.webp`))

const projects = [
  { slug: 'work', title: '工作内容', subtitle: '从真实需求走向完整交付', type: 'WORK PROJECTS', image: publicAsset('assets/directory/1.png'), tone: 'mint', count: '34 PAGES', contents: ['游戏化运营活动', '会员体系与联合活动', '运营视觉与海报创作'], tags: ['UI 设计', '运营活动', '商业视觉'], intro: '整理真实工作项目中的活动页面、会员体系、运营视觉与商业设计，呈现从需求理解到视觉交付的完整过程。', gallery: numberedGallery('work', 34), sections: [
    {id: 'dragon-boat', label: '端午节游戏化运营', start: 0},
    {id: 'online-earnings', label: '酷我音乐网赚', start: 6},
    {id: 'member-upgrade', label: '会员升级活动', start: 13},
    {id: 'member-618', label: '618 会员活动', start: 16},
    {id: 'student-member', label: '学生会员运营', start: 19},
    {id: 'fashion-week', label: '时装周跨界活动', start: 26},
    {id: 'ai-posters', label: 'AI 海报创作', start: 31},
  ] },
  { slug: 'visual', title: '视觉设计', subtitle: '让视觉表达更清晰、更有吸引力', type: 'VISUAL DESIGN', image: publicAsset('assets/directory/2.png'), tone: 'purple', count: '11 PAGES', contents: ['活动页视觉设计', '运营海报与弹窗', '图标与视觉延展'], tags: ['活动 H5', '海报设计', '视觉延展'], intro: '以音乐与运营活动为核心，展示活动页、闪屏、弹窗、海报、图标及多场景视觉延展。', gallery: numberedGallery('visual', 11), sections: [
    {id: 'activity-pages', label: '活动页视觉设计', start: 0},
    {id: 'campaign-visuals', label: '运营海报与弹窗', start: 4},
    {id: 'visual-extension', label: '图标与视觉延展', start: 8},
  ] },
  { slug: 'ip', title: 'IP设计', subtitle: '让角色与场景建立独特记忆', type: 'IP DESIGN', image: publicAsset('assets/directory/3.png'), tone: 'navy', count: '9 PAGES', contents: ['耶音 YAYIN', '角色设定与表情', '三维场景与应用'], tags: ['角色设定', 'IP 延展', '3D 设计'], intro: '围绕 QQ 音乐概念 IP「耶音 YAYIN」，呈现设计理念、角色设定、表情延展、三维场景与应用成果。', gallery: numberedGallery('ip', 9), sections: [
    {id: 'yayin', label: '耶音 YAYIN', start: 0},
    {id: 'character-system', label: '角色设定与表情', start: 3},
    {id: 'scene-application', label: '三维场景与应用', start: 6},
  ] },
]

const siteNavItems = [
  {label: '首页', href: pageHref()},
  {label: '关于我', href: pageHref('#about')},
  {label: '精选项目', href: pageHref('#work')},
  {label: '联系我', href: pageHref('#contact')}
]

const detailNavItems = [
  {label: '工作内容', href: pageHref('?project=work')},
  {label: '视觉设计', href: pageHref('visual/')},
  {label: 'IP设计', href: pageHref('?project=ip')}
]

const projectHref = slug => slug === 'visual' ? pageHref('visual/') : pageHref(`?project=${slug}`)

const contactJumpKey = 'portfolio-contact-jump-once'

function markContactJump() {
  try { window.sessionStorage.setItem(contactJumpKey, '1') } catch { /* The link still works without storage. */ }
}

function hasContactJump() {
  if (window.location.hash !== '#contact') return false
  try { return window.sessionStorage.getItem(contactJumpKey) === '1' } catch { return false }
}

function SiteHeader({ detail = false, logoToResume = false, activeIndex, projectTitle }) {
  const initialActiveIndex = activeIndex ?? 0
  const [scrollActiveIndex, setScrollActiveIndex] = useState(initialActiveIndex)

  useEffect(() => {
    setScrollActiveIndex(initialActiveIndex)
  }, [initialActiveIndex])

  useEffect(() => {
    if (!logoToResume || detail) return undefined

    const sectionIds = ['home', 'about', 'work', 'contact']
    let frame = 0

    const updateActiveSection = () => {
      frame = 0
      const sections = sectionIds.map(id => document.getElementById(id))
      const marker = window.scrollY + Math.min(window.innerHeight * 0.38, 360)
      let nextIndex = 0

      sections.forEach((section, index) => {
        if (section && section.offsetTop <= marker) nextIndex = index
      })

      const documentBottom = document.documentElement.scrollHeight - window.innerHeight
      if (documentBottom > 0 && window.scrollY >= documentBottom - 4) nextIndex = sectionIds.length - 1
      setScrollActiveIndex(previous => previous === nextIndex ? previous : nextIndex)
    }

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateActiveSection)
    }

    updateActiveSection()
    window.addEventListener('scroll', requestUpdate, {passive: true})
    window.addEventListener('resize', requestUpdate)
    window.addEventListener('hashchange', requestUpdate)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
      window.removeEventListener('hashchange', requestUpdate)
    }
  }, [logoToResume, detail])

  return <div className="site-header shell">
    <PillNav
      logo={detail ? <ArrowLeft className="nav-back-icon" aria-hidden="true"/> : <img className="nav-profile-photo" src={publicAsset('assets/profile/nav-avatar.webp')} alt=""/>}
      logoAlt={detail ? '返回首页精选项目' : logoToResume ? '查看刘纪远个人简历' : '刘纪远作品集首页'}
      logoHref={detail ? pageHref('#work') : logoToResume ? pageHref('?resume=1') : pageHref()}
      brandHref={detail ? pageHref('#work') : pageHref()}
      brandText={detail ? projectTitle : 'LIU JIYUAN — PORTFOLIO 2026'}
      items={detail ? detailNavItems : siteNavItems}
      defaultActiveIndex={initialActiveIndex}
      activeIndex={scrollActiveIndex}
      theme="light"
      layout="joined"
      surface="glass"
      size="lg"
      itemStyle="plain"
      hoverEffect="fill"
      indicator="dot"
      highlightColor="#ff7a36"
      highlightTextColor="#ffffff"
      ariaLabel={detail ? '精选项目导航' : '作品集主导航'}
    />
  </div>
}

const loadTextureImage = src => new Promise(resolve => {
  const image = new Image()
  image.onload = () => resolve(image)
  image.onerror = () => resolve(null)
  image.src = src
})

const roundedRect = (ctx, x, y, width, height, radius) => {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.closePath()
}

const drawCover = (ctx, image, x, y, width, height, zoom = 1) => {
  if (!image) return
  const scale = Math.max(width / image.width, height / image.height) * zoom
  const sourceWidth = width / scale
  const sourceHeight = height / scale
  const sourceX = (image.width - sourceWidth) / 2
  const sourceY = Math.max(0, (image.height - sourceHeight) * .22)
  ctx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height)
}

function useBadgeTextures() {
  const [textures, setTextures] = useState({front: undefined, back: undefined})

  useEffect(() => {
    let active = true
    Promise.all([
      document.fonts?.ready || Promise.resolve(),
      loadTextureImage(publicAsset('assets/profile/badge-photo.webp')),
      loadTextureImage(publicAsset('assets/profile/wechat-qr.png'))
    ]).then(([, photo, qr]) => {
      if (!active) return
      const width = 1024
      const height = 1440
      const makeCanvas = () => { const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height; return canvas }
      const fillCard = ctx => {
        const gradient = ctx.createLinearGradient(0, 0, width, height)
        gradient.addColorStop(0, '#ffe1aa')
        gradient.addColorStop(.46, '#fff0cf')
        gradient.addColorStop(1, '#ffd18b')
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, width, height)
        const glow = ctx.createRadialGradient(180, 170, 20, 180, 170, 820)
        glow.addColorStop(0, 'rgba(255,255,255,.48)')
        glow.addColorStop(.58, 'rgba(255,255,255,.12)')
        glow.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, width, height)
        ctx.fillStyle = 'rgba(255,255,255,.1)'
        for (let x = 0; x < width; x += 7) ctx.fillRect(x, 0, 1, height)
        for (let y = 0; y < height; y += 4) {
          for (let x = (y * 13) % 17; x < width; x += 17) {
            const alpha = .025 + ((x * 7 + y * 11) % 9) / 620
            ctx.fillStyle = `rgba(255,255,255,${alpha})`
            ctx.fillRect(x, y, 1.2, 1.2)
          }
        }
        ctx.strokeStyle = 'rgba(255,255,255,.64)'
        ctx.lineWidth = 7
        roundedRect(ctx, 18, 18, width - 36, height - 36, 54)
        ctx.stroke()
      }

      const front = makeCanvas()
      const frontCtx = front.getContext('2d')
      fillCard(frontCtx)
      frontCtx.save()
      roundedRect(frontCtx, 58, 150, 908, 720, 46)
      frontCtx.clip()
      frontCtx.fillStyle = '#fff6ed'
      frontCtx.fillRect(58, 150, 908, 720)
      drawCover(frontCtx, photo, 58, 150, 908, 720, 1.35)
      frontCtx.restore()
      frontCtx.strokeStyle = 'rgba(255,255,255,.94)'
      frontCtx.lineWidth = 14
      roundedRect(frontCtx, 58, 150, 908, 720, 46)
      frontCtx.stroke()
      frontCtx.fillStyle = '#d86427'
      frontCtx.font = '800 24px Nunito Variable, sans-serif'
      frontCtx.letterSpacing = '5px'
      frontCtx.fillText("HELLO, I'M", 82, 965)
      frontCtx.fillStyle = '#392921'
      frontCtx.font = '900 70px "Noto Sans SC Variable", sans-serif'
      frontCtx.fillText('刘纪远', 78, 1048)
      frontCtx.fillStyle = '#775d46'
      frontCtx.font = '700 28px Nunito Variable, sans-serif'
      frontCtx.fillText('UI / VISUAL DESIGNER', 82, 1110)
      frontCtx.strokeStyle = 'rgba(125,84,37,.22)'
      frontCtx.lineWidth = 2
      frontCtx.beginPath(); frontCtx.moveTo(82, 1230); frontCtx.lineTo(942, 1230); frontCtx.stroke()
      frontCtx.fillStyle = '#856c55'
      frontCtx.letterSpacing = '0px'
      frontCtx.font = '700 33px Nunito Variable, sans-serif'
      frontCtx.fillText('PHONE', 82, 1302)
      frontCtx.fillText('132 7541 0532', 230, 1302)
      frontCtx.fillText('EMAIL', 82, 1362)
      frontCtx.fillText('2228547022@qq.com', 230, 1362)

      const back = makeCanvas()
      const backCtx = back.getContext('2d')
      fillCard(backCtx)
      backCtx.fillStyle = '#b8663d'
      backCtx.font = '800 24px Nunito Variable, sans-serif'
      backCtx.fillText('CONTACT CARD', 72, 105)
      backCtx.fillStyle = '#392921'
      backCtx.font = '900 70px "Noto Sans SC Variable", sans-serif'
      backCtx.textAlign = 'center'
      backCtx.fillText('保持联系', width / 2, 220)
      backCtx.fillStyle = '#fff'
      roundedRect(backCtx, 190, 292, 644, 644, 48)
      backCtx.fill()
      if (qr) backCtx.drawImage(qr, 220, 322, 584, 584)
      backCtx.fillStyle = '#392921'
      backCtx.font = '700 34px "Noto Sans SC Variable", sans-serif'
      backCtx.fillText('扫码添加微信', width / 2, 1020)
      backCtx.fillStyle = '#856c55'
      backCtx.font = '800 21px Nunito Variable, sans-serif'
      backCtx.fillText('LIU JIYUAN · UI / VISUAL DESIGNER', width / 2, 1090)
      backCtx.strokeStyle = 'rgba(125,84,37,.22)'
      backCtx.lineWidth = 2
      backCtx.beginPath(); backCtx.moveTo(92, 1180); backCtx.lineTo(932, 1180); backCtx.stroke()
      backCtx.textAlign = 'left'
      backCtx.fillStyle = '#775d46'
      backCtx.font = '700 25px Nunito Variable, sans-serif'
      backCtx.fillText('PHONE  132 7541 0532', 92, 1260)
      backCtx.fillText('EMAIL   2228547022@qq.com', 92, 1320)

      setTextures({front: front.toDataURL('image/png'), back: back.toDataURL('image/png')})
    })
    return () => { active = false }
  }, [])

  return textures
}

function InteractiveBadge() {
  const textures = useBadgeTextures()
  const [isMobileBadge, setIsMobileBadge] = useState(() => window.matchMedia('(max-width: 700px)').matches)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 700px)')
    const updateBadgeLayout = event => setIsMobileBadge(event.matches)
    setIsMobileBadge(media.matches)
    media.addEventListener('change', updateBadgeLayout)
    return () => media.removeEventListener('change', updateBadgeLayout)
  }, [])

  return <div className="badge-stage lanyard-badge-stage">
    <React.Suspense fallback={null}><Lanyard
      className="portfolio-lanyard"
      frontImage={textures.front}
      backImage={textures.back}
      imageFit="cover"
      cardColor="#ffe0a8"
      orientation="portrait"
      finish="frosted"
      cornerRadius={0.28}
      size={isMobileBadge ? 0.434 : 0.62}
      anchor={isMobileBadge ? 'center' : 'farRight'}
      strapLength={0.66}
      strapColor="#ff7a36"
      strapWidth={0.72}
      metal="silver"
      gravity={0.62}
      damping={0.72}
      elasticity={0.4}
      breeze={0.06}
      tiltStrength={12}
      flipButtonLabel="点击联系"
      interactive
      intro={false}
    /></React.Suspense>
    <span className="sr-only">刘纪远，UI / VISUAL DESIGNER。拖拽名片可倾斜摆动，点击可翻面查看联系方式。</span>
  </div>
}

function DesktopBadge() {
  const [showBadge, setShowBadge] = useState(() => window.matchMedia('(min-width: 701px)').matches)
  const [nearBadge, setNearBadge] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(min-width: 701px)')
    const update = event => setShowBadge(event.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!showBadge || nearBadge) return undefined
    const target = document.querySelector('.about-grid')
    if (!target || !('IntersectionObserver' in window)) {
      setNearBadge(true)
      return undefined
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNearBadge(true)
        observer.disconnect()
      }
    }, { rootMargin: '500px 0px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [showBadge, nearBadge])

  return showBadge && nearBadge ? <InteractiveBadge/> : null
}

function CopyContactCard({ label, displayValue, copyValue, icon: Icon }) {
  const [copyStatus, setCopyStatus] = useState('idle')

  useEffect(() => {
    if (copyStatus === 'idle') return undefined
    const timer = window.setTimeout(() => setCopyStatus('idle'), 1600)
    return () => window.clearTimeout(timer)
  }, [copyStatus])

  const copyContact = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(copyValue)
      } else {
        const input = document.createElement('textarea')
        input.value = copyValue
        input.setAttribute('readonly', '')
        input.style.position = 'fixed'
        input.style.opacity = '0'
        document.body.appendChild(input)
        input.select()
        document.execCommand('copy')
        input.remove()
      }
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
  }

  const tip = copyStatus === 'copied' ? '已复制' : copyStatus === 'failed' ? '复制失败' : '点击复制'

  return <button className={`contact-info-card contact-copy-card ${copyStatus !== 'idle' ? 'is-copying' : ''}`} type="button" onClick={copyContact} aria-label={`复制${label === 'PHONE' ? '电话号码' : '邮箱地址'} ${displayValue}`}>
    <span>{label}</span>
    <strong>{displayValue}</strong>
    <Icon size={22}/>
    <span className="contact-copy-tip" role="status" aria-live="polite">{tip}</span>
  </button>
}

function App() {
  const [heroAccentsRevealed, setHeroAccentsRevealed] = useState(false)
  const params = new URLSearchParams(window.location.search)
  const visualPath = /\/(visual|visual-design)$/.test(window.location.pathname.replace(/\/$/, ''))
  const selectedProject = visualPath ? 'visual' : params.get('project')
  const detail = projects.find(project => project.slug === selectedProject)
  const [showIntro, setShowIntro] = useState(() => params.get('resume') !== '1' && !detail && !hasContactJump())

  useEffect(() => {
    if (detail || params.get('resume') === '1' || showIntro || !window.location.hash) return undefined
    const id = decodeURIComponent(window.location.hash.slice(1))
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({behavior: 'instant', block: 'start'})
      if (id === 'contact') {
        try { window.sessionStorage.removeItem(contactJumpKey) } catch { /* Storage is optional. */ }
      }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [detail, showIntro])

  if (params.get('resume') === '1') return <ResumePage/>
  if (detail) return <ProjectDetail project={detail}/>
  return <>
    {showIntro && <PortfolioIntro onFinish={() => setShowIntro(false)}/>}
    <main inert={showIntro}>
    <SiteHeader logoToResume/>
    <section className="hero" id="home">
      <DotGrid className="hero-dot-grid" baseColor="#e3cbbb" activeColor="#ff7a36" dotSize={3} gap={25} proximity={150} strength={1.15} bounce={0.65} returnDuration={0.9} shockRadius={300} shockStrength={2.25} swell={0.9} glow={0.35} opacity={0.5} clickShock={false}/>
      <div className="hero-content shell">
        <AnimatedContent className="hero-copy" trigger="mount" distance={55} duration={0.9} stagger={0.08} blur={4}>
          <h1 className="visual-title">
            <Magnet
              padding={0}
              magnetStrength={20}
              maxOffset={8.5}
              wrapperClassName="visual-title-magnet"
              innerClassName="visual-title-magnet__inner"
              style={{ width: '100%', height: '100%', display: 'block' }}
            >
              <TiltedCard altText="视觉作品集 2026" rotateAmplitude={7} scaleOnHover={1.025} glare={0.1} shadow={0.12} parallax={0.35}>
                <TiltedCardLayer depth={14}><img src={publicAsset('assets/hero/title.webp')} alt="视觉作品集 2026" draggable="false"/></TiltedCardLayer>
              </TiltedCard>
            </Magnet>
          </h1>
          <p className="hero-self-intro">刘纪远&nbsp; | &nbsp;26届应届生&nbsp; | &nbsp;视觉传达设计</p>
          <div className="hero-actions">
            <span className="tiny-note">Based in China<br/>UI / VISUAL DESIGNER</span>
            <a className="hero-work-orbit" href="#work" aria-label="查看作品">
              <CircularText
                text="PERSIST（DESIGN）EFFORT（WORK）"
                spinDuration={18}
                onHover="speedUp"
                direction="clockwise"
                size={196}
                fontSize={14.5}
                fontWeight={900}
                arcSpan={330}
                color="#ff7a36"
                startAngle={-8}
                hoverTilt={8}
                className="hero-circular-copy"
              >
                <span className="hero-round-cta"><span>查看</span><span>作品</span></span>
              </CircularText>
            </a>
          </div>
        </AnimatedContent>
        <AnimatedContent className="hero-art" trigger="mount" direction="horizontal" reverse distance={90} duration={1.05} delay={0.12} aria-label="毛绒质感的设计师工作场景">
          <div className="check-grid"/>
          <TiltedCard
            className={`hero-scene-tilt ${heroAccentsRevealed ? 'is-revealed' : ''}`}
            altText="毛绒质感的设计师工作场景"
            rotateAmplitude={9}
            scaleOnHover={1.012}
            perspective={1100}
            smoothness={0.88}
            glare={0}
            shadow={0}
            parallax={0.46}
            onActivate={setHeroAccentsRevealed}
            interactionArea={{ left: 0.2, top: 0.43, width: 0.8, height: 0.53 }}
          >
            <TiltedCardLayer depth={10}>
              <div className="scene-group">
                <picture className="hero-scene-media">
                  <source media="(max-width: 700px)" srcSet={publicAsset('assets/hero/mobile/scene-small.webp')}/>
                  <img className="hero-scene" src={publicAsset('assets/hero/person.webp')} alt="坐在电脑前创作的卡通人物"/>
                </picture>
                {!showIntro && <>
                  <picture><source media="(max-width: 700px)" srcSet={publicAsset('assets/hero/mobile/red-bird.png')}/><img className="bird bird-red" src={publicAsset('assets/hero/red-bird.png')} alt="" loading="lazy" decoding="async"/></picture>
                  <picture><source media="(max-width: 700px)" srcSet={publicAsset('assets/hero/mobile/green-bird.png')}/><img className="bird bird-green" src={publicAsset('assets/hero/green-bird.png')} alt="" loading="lazy" decoding="async"/></picture>
                  <img className="motion-line motion-line-warm" src={publicAsset('assets/hero/orange-line.png')} alt="" loading="lazy" decoding="async"/>
                  <img className="motion-line motion-line-blue" src={publicAsset('assets/hero/blue-line.png')} alt="" loading="lazy" decoding="async"/>
                  <picture><source media="(max-width: 700px)" srcSet={publicAsset('assets/hero/mobile/offer-ribbons.webp')}/><img className="offer" src={publicAsset('assets/hero/offer.png')} alt="offer 信封" loading="lazy" decoding="async"/></picture>
                  <picture><source media="(max-width: 700px)" srcSet={publicAsset('assets/hero/mobile/exclamation.png')}/><img className="exclamation-image-pop" src={publicAsset('assets/hero/exclamation.png')} alt="" loading="lazy" decoding="async"/></picture>
                </>}
              </div>
            </TiltedCardLayer>
          </TiltedCard>
        </AnimatedContent>
      </div>
      <div className="hero-ticker" aria-label="UI DESIGN · VISUAL DESIGN · BRAND EXPERIENCE · 3D & AI">
        <div className="hero-ticker-track">
          <span className="hero-ticker-copy">UI DESIGN ✦ VISUAL DESIGN ✦ BRAND EXPERIENCE ✦ 3D & AI ✦</span>
          <span className="hero-ticker-copy" aria-hidden="true">UI DESIGN ✦ VISUAL DESIGN ✦ BRAND EXPERIENCE ✦ 3D & AI ✦</span>
          <span className="hero-ticker-copy" aria-hidden="true">UI DESIGN ✦ VISUAL DESIGN ✦ BRAND EXPERIENCE ✦ 3D & AI ✦</span>
          <span className="hero-ticker-copy" aria-hidden="true">UI DESIGN ✦ VISUAL DESIGN ✦ BRAND EXPERIENCE ✦ 3D & AI ✦</span>
        </div>
      </div>
    </section>

    <section className="about section shell" id="about"><AnimatedContent className="about-inner" distance={70} duration={0.9} stagger={0.1} blur={5}>
      <header className="portfolio-heading">
        <span className="portfolio-heading-kicker">01 / ABOUT ME</span>
        <strong className="portfolio-heading-label">关于我</strong>
        <h2>经历塑造判断，<br/>好奇心保持创作鲜活</h2>
        <p>从真实项目与多元实践中积累经验，持续探索更清晰、更有温度的视觉表达。</p>
      </header>
      <div className="about-grid">
        <div className="about-info-layout">
          <div className="about-intro-copy">
            <p>你好，我是<strong>刘纪远</strong>，就读于山东工艺美术学院视觉传达设计专业，是一名关注 <b>UI、视觉与 AI 创作</b>的 26 届毕业生。我习惯用清晰的设计逻辑组织信息，并以 AIGC 辅助视觉探索，让界面、运营场景与品牌 IP 串联起来；重视沟通协作，也关注设计从需求理解到最终落地的完整结果。</p>
          </div>

          <div className="about-discipline-grid" aria-label="专业方向">
            <article><span>UI DESIGN</span><h3>UI 设计</h3><p>界面体验与设计规范</p></article>
            <article><span>VISUAL</span><h3>运营视觉</h3><p>活动页面与营销创意</p></article>
            <article><span>AIGC / IP</span><h3>AIGC / IP</h3><p>角色设定与场景探索</p></article>
            <article><span>MULTI-DESIGN</span><h3>多元设计</h3><p>品牌、字体与三维表达</p></article>
          </div>

          <div className="about-experience-block">
            <div className="about-experience-list">
              <article><time>2026.07 — 至今</time><div><h4>艺点文化传播有限公司</h4><b>独立设计师</b><p>负责 UI、运营活动及商业海报视觉，从需求对接、创意设计到最终交付。</p></div></article>
              <article><time>2025.04 — 2025.11</time><div><h4>腾讯音乐集团</h4><b>视觉设计实习生</b><p>参与酷我音乐、波点音乐的主视觉、运营物料、贴纸与 UI 改版设计。</p></div></article>
              <article><time>2025.01 — 2025.03</time><div><h4>沃克沃克（北京）</h4><b>设计师实习生</b><p>参与“我们的网球”小程序 UI 与视觉改版，完善页面、图标和交互流程。</p></div></article>
            </div>
          </div>

          <div className="about-contact-strip">
            <a href="tel:13275410532"><span>TEL</span><strong>132 7541 0532</strong></a>
            <a href="mailto:2228547022@qq.com"><span>EMAIL</span><strong>2228547022@qq.com</strong></a>
            <div><span>EDUCATION</span><strong>山东工艺美术学院</strong></div>
          </div>
        </div>
        <DesktopBadge/>
      </div>
    </AnimatedContent></section>

    <section className="work-section section directory-section" id="work">
      <div className="shell"><AnimatedContent distance={75} duration={0.9} stagger={0.09} blur={4}><header className="portfolio-heading">
        <span className="portfolio-heading-kicker">02 / SELECTED WORK</span>
        <strong className="portfolio-heading-label">项目作品</strong>
        <h2>作品集目录</h2>
        <p>按照完整作品集的章节顺序，浏览工作项目、视觉设计与 IP 设计。</p>
      </header>
        <div className="directory-grid">{projects.map((p, i) => <a href={projectHref(p.slug)} className={`directory-card ${p.tone}`} key={p.title}>
          <div className="directory-cover"><img src={p.image} alt={`${p.title}章节封面`} loading="lazy" decoding="async"/><span>0{i+1}</span></div>
          <div className="directory-copy"><div className="directory-meta"><span>{p.type}</span><span>{p.count}</span></div><h3>{p.title}</h3><ul>{p.contents.map(item=><li key={item}>{item}</li>)}</ul><span className="directory-entry-button" aria-label="点击进入章节"><img className="button-default" src={publicAsset('assets/ui/directory-button-default.png')} alt="点击进入章节"/><img className="button-hover" src={publicAsset('assets/ui/directory-button-hover.png')} alt=""/></span></div>
        </a>)}</div></AnimatedContent>
      </div>
    </section>

    <footer className="contact" id="contact"><div className="contact-shell"><AnimatedContent distance={65} duration={0.9} stagger={0.08} blur={4}>
      <header className="contact-head portfolio-contact-head">
        <div className="portfolio-heading">
          <span className="portfolio-heading-kicker">03 / CONTACT</span>
          <strong className="portfolio-heading-label">联系我</strong>
          <h2>期待交流<br/>视觉与体验</h2>
          <p>如果你正在寻找一位有想法、懂落地、对视觉保持热情的 UI 视觉设计师，欢迎联系我。</p>
        </div>
        <figure className="contact-qr-card">
          <img src={publicAsset('assets/profile/wechat-qr.png')} alt="刘纪远微信二维码" loading="lazy" decoding="async" />
          <figcaption><span>WECHAT / QR</span><b>微信扫码联系</b></figcaption>
        </figure>
      </header>
      <div className="contact-info-grid">
        <CopyContactCard label="PHONE" displayValue="132 7541 0532" copyValue="13275410532" icon={Phone}/>
        <CopyContactCard label="EMAIL" displayValue="2228547022@qq.com" copyValue="2228547022@qq.com" icon={Mail}/>
        <a className="contact-info-card contact-info-static" href={pageHref('?resume=1')}><span>RESUME</span><strong>查看个人简历</strong><FileText size={22}/></a>
      </div>
      <div className="contact-footer"><span>LIU JIYUAN · UI / VISUAL DESIGNER</span><span>PORTFOLIO / 2026</span></div>
    </AnimatedContent></div></footer>
    <a className="floating-mail" href="mailto:2228547022@qq.com"><Mail/> <span>Say hello</span></a>
    </main>
  </>
}

function ResumePage() {
  return <main className="resume-page">
    <SiteHeader activeIndex={-1}/>
    <section className="resume-content shell">
      <header className="resume-heading">
        <div><span>PERSONAL RESUME / 2026</span><h1>个人简历</h1><p>刘纪远 · UI / VISUAL DESIGNER</p></div>
        <div className="resume-actions">
          <a href={publicAsset('assets/resume/liu-jiyuan-resume.pdf')} target="_blank" rel="noreferrer">打开原始 PDF</a>
          <a className="resume-download" href={publicAsset('assets/resume/liu-jiyuan-resume.pdf')} download="刘纪远个人简历.pdf">下载简历</a>
        </div>
      </header>
      <figure className="resume-document">
        <img src={publicAsset('assets/resume/liu-jiyuan-resume.png')} alt="刘纪远个人简历，包含个人信息、教育背景、软件技能、工作经验与校园经历" loading="lazy" decoding="async"/>
      </figure>
      <footer className="resume-footer"><span>LIU JIYUAN · PORTFOLIO 2026</span><a href={pageHref()}>返回作品集首页</a></footer>
    </section>
  </main>
}

function ProjectDetail({project}) {
  const projectIndex = projects.findIndex(item => item.slug === project.slug)
  const projectNumber = String(projectIndex + 1).padStart(2, '0')
  const [activeSection, setActiveSection] = useState(project.sections[0]?.id)

  useEffect(() => {
    setActiveSection(project.sections[0]?.id)
    let frame = 0

    const updateActiveSection = () => {
      frame = 0
      const marker = window.scrollY + Math.min(window.innerHeight * .34, 320)
      let nextSection = project.sections[0]?.id

      project.sections.forEach(section => {
        const node = document.getElementById(`${project.slug}-${section.id}`)
        const documentTop = node ? node.getBoundingClientRect().top + window.scrollY : Infinity
        if (documentTop <= marker) nextSection = section.id
      })

      setActiveSection(previous => previous === nextSection ? previous : nextSection)
    }

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateActiveSection)
    }

    updateActiveSection()
    window.addEventListener('scroll', requestUpdate, {passive: true})
    window.addEventListener('resize', requestUpdate)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
    }
  }, [project])

  const jumpToSection = (event, section) => {
    event.preventDefault()
    const node = document.getElementById(`${project.slug}-${section.id}`)
    if (!node) return
    setActiveSection(section.id)
    node.scrollIntoView({behavior: 'smooth', block: 'start'})
    window.history.replaceState(null, '', `#${project.slug}-${section.id}`)
  }

  return <main className={`detail-page detail-page-${project.slug}`}>
    <SiteHeader detail activeIndex={projectIndex} projectTitle={project.title}/>
    <nav className="detail-section-nav" aria-label={`${project.title}项目目录`}>
      <span className="detail-section-nav-title">PROJECT INDEX</span>
      <div className="detail-section-nav-list">
        {project.sections.map((section, index) => <a
          key={section.id}
          href={`#${project.slug}-${section.id}`}
          className={activeSection === section.id ? 'is-active' : ''}
          aria-current={activeSection === section.id ? 'location' : undefined}
          onClick={event => jumpToSection(event, section)}
        ><b>{String(index + 1).padStart(2, '0')}</b><span>{section.label}</span></a>)}
      </div>
    </nav>
    <header className={`detail-hero ${project.tone}`}>
      <div className="shell detail-hero-layout">
        <div className="detail-hero-title">
          <span className="detail-hero-kicker">PROJECT {projectNumber} / {project.type}</span>
          <h1>{project.title}</h1>
          <p className="detail-hero-subtitle">{project.subtitle}</p>
        </div>
        <strong className="detail-hero-number" aria-hidden="true">{projectNumber}</strong>
        <div className="detail-hero-divider"/>
        <p className="detail-hero-intro">{project.intro}</p>
        <dl className="detail-hero-meta">
          <div><dt>设计领域</dt><dd>{project.tags.join(' · ')}</dd></div>
          <div><dt>项目规模</dt><dd>{project.count}</dd></div>
        </dl>
      </div>
    </header>
    <section className="detail-gallery shell">{project.gallery.map((src,index) => {
      const section = project.sections.find(item => item.start === index)
      return <figure
        key={src}
        id={section ? `${project.slug}-${section.id}` : undefined}
        className={section ? 'detail-section-anchor' : undefined}
      ><img src={src} alt={`${project.title} 项目图 ${index+1}`} loading="lazy" decoding="async"/></figure>
    })}</section>
    <footer className="detail-footer"><div className="shell"><div><span>NEXT STEP</span><h2>喜欢这个项目？<br/>欢迎聊聊更多细节。</h2></div><a href={pageHref('#contact')} onClick={markContactJump}>联系我 <ArrowUpRight/></a></div></footer>
  </main>
}

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
