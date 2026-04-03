export function initHome() {
  initTabs()
  initButtonScroll()
  initSectionFade()
  initSectionTransitions()
  initOverviewText()
  initVideoHero()
}

// ─── Config ───────────────────────────────────────────────────────

const CFG = {
  inDuration:  300,
  outDuration: 300,
  translateY:  10,
  ease:        'ease',
}

// ─── Tabs ─────────────────────────────────────────────────────────

let tabsSwitching = false

function initTabs() {
  const tabs = document.querySelectorAll('[data-tab]')
  const descriptions = document.querySelectorAll('[data-description]')
  if (!tabs.length) return

  const firstKey = tabs[0].dataset.tab
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === firstKey))

  const firstDesc = document.querySelector(`[data-description="${firstKey}"]`)
  if (firstDesc) {
    firstDesc.classList.add('active')
    firstDesc.style.opacity = '0'

    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      animateInDesc(firstDesc)
      obs.disconnect()
    }, { threshold: 0.3 })
    obs.observe(firstDesc)
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', async () => {
      const key = tab.dataset.tab
      if (tabsSwitching || tab.classList.contains('active')) return
      tabsSwitching = true

      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === key))

      const current = [...descriptions].find(d => d.classList.contains('active'))
      const next    = [...descriptions].find(d => d.dataset.description === key)

      if (current) {
        await fadeOut(current)
        current.classList.remove('active')
      }

      if (next) await animateInDesc(next)

      tabsSwitching = false
    })
  })
}

async function animateInDesc(container) {
  container.style.opacity   = '0'
  container.style.transform = `translateY(${CFG.translateY}px)`
  container.classList.add('active')

  await new Promise(r => requestAnimationFrame(r))

  await container.animate(
    [
      { opacity: 0, transform: `translateY(${CFG.translateY}px)` },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: CFG.inDuration, easing: CFG.ease, fill: 'forwards' }
  ).finished

  container.style.opacity   = ''
  container.style.transform = ''
}

async function fadeOut(el) {
  el.getAnimations().forEach(a => a.cancel())
  await el.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    { duration: CFG.outDuration, easing: CFG.ease, fill: 'forwards' }
  ).finished
  el.style.opacity = ''
}

// ─── Button scroll ────────────────────────────────────────────────

function initButtonScroll() {
  document.querySelectorAll('[data-button]').forEach(btn => {
    const target = document.querySelector(`[data-section="${btn.dataset.button}"]`)
    if (!target) return
    btn.addEventListener('click', () => target.scrollIntoView({ behavior: 'smooth' }))
  })
}

// ─── Hero scroll: video-inner + overlay ───────────────────────────

function initSectionFade() {
  const sections = Array.from(document.querySelectorAll('[data-section]'))
  if (sections.length < 2) return

  const hero      = sections.find(s => s.dataset.section === 'hero')
  const overview  = sections.find(s => s.dataset.section === 'overview')
  if (!hero || !overview) return

  const videoInner = hero.querySelector('.video-inner')
  const overlay    = document.querySelector('.overlay')

  // Natural dims stored as viewport ratios so they stay correct on any resize.
  // Width ratio: naturalWFrac × innerWidth = natural px width (always up-to-date).
  // Height: 60dvh = innerHeight × 0.6 (computed inline in update).
  // Border-radius: read once at init (px/rem value, not viewport-relative).
  let naturalWFrac = 0
  let initVideoBR  = 0
  if (videoInner) {
    naturalWFrac = videoInner.getBoundingClientRect().width / window.innerWidth
    initVideoBR  = parseFloat(getComputedStyle(videoInner).borderRadius) || 0
  }

  window.addEventListener('resize', () => update(), { passive: true })

  let ticking = false

  const tabsSection = document.querySelector('[data-section="tabs"]')

  function update() {
    // Force hero section to never scale/fade (override any Webflow CSS)
    hero.style.setProperty('opacity',   '1',    'important')
    hero.style.setProperty('transform', 'none', 'important')

    const overviewRect = overview.getBoundingClientRect()
    const overviewTop  = overviewRect.top

    // ── Hero: animate video-inner as overview enters from below ──
    if (videoInner) {
      const heroRect       = hero.getBoundingClientRect()
      const isMobileTablet = window.innerWidth <= 991
      const naturalW       = naturalWFrac * window.innerWidth
      const naturalH       = naturalW * 9 / 16
      const targetW        = isMobileTablet ? window.innerHeight * 16 / 9 : window.innerWidth
      const targetH        = isMobileTablet ? window.innerHeight           : window.innerWidth * 9 / 16

      if (overviewTop >= 0) {
        const progress = Math.max(0, Math.min(1, (heroRect.bottom - overviewTop) / heroRect.height))
        const w        = naturalW + (targetW - naturalW) * progress
        const h        = naturalH + (targetH - naturalH) * progress
        videoInner.style.width        = `${w}px`
        videoInner.style.height       = `${h}px`
        videoInner.style.opacity      = String(1 - 0.75 * progress)
        videoInner.style.borderRadius = `${initVideoBR * (1 - progress)}px`
        if (overlay) overlay.style.opacity = String(progress)
      } else {
        videoInner.style.width        = `${targetW}px`
        videoInner.style.height       = `${targetH}px`
        videoInner.style.opacity      = '0.25'
        videoInner.style.borderRadius = '0px'
        if (overlay) overlay.style.opacity = '1'
      }
    }

    // ── Overview: scroll-based scale+fade as tabs enters, over 50vh ──
    if (tabsSection) {
      const tabsTop  = tabsSection.getBoundingClientRect().top
      const progress = Math.max(0, Math.min(1, (overviewRect.bottom - tabsTop) / (window.innerHeight * 0.5)))
      overview.style.opacity   = String(1 - progress)
      overview.style.transform = `scale(${1 - 0.05 * progress})`
    }
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { update(); ticking = false })
      ticking = true
    }
  }, { passive: true })

  update()
}

// ─── Triggered transitions ────────────────────────────────────────

function initSectionTransitions() {
  const overviewSection = document.querySelector('[data-section="overview"]')
  const overviewBtn     = document.querySelector('[data-button="overview"]')

  // [data-button="overview"]: fade out when overview enters, fade in when it leaves
  if (overviewBtn && overviewSection) {
    let overviewVisible = false
    const btnObs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !overviewVisible) {
        overviewVisible = true
        overviewBtn.getAnimations().forEach(a => a.cancel())
        overviewBtn.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: CFG.outDuration, easing: CFG.ease, fill: 'forwards' }
        )
      } else if (!entry.isIntersecting && overviewVisible) {
        overviewVisible = false
        overviewBtn.getAnimations().forEach(a => a.cancel())
        overviewBtn.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: CFG.inDuration, easing: CFG.ease, fill: 'forwards' }
        )
      }
    }, { threshold: 0.1 })
    btnObs.observe(overviewSection)
  }
}

// ─── Overview paragraph ───────────────────────────────────────────

function initOverviewText() {
  const section = document.querySelector('[data-section="overview"]')
  if (!section) return
  const para = section.querySelector('p')
  if (!para) return

  para.style.opacity   = '0'
  para.style.transform = `translateY(${CFG.translateY}px)`

  const obs = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return

    para.animate(
      [
        { opacity: 0, transform: `translateY(${CFG.translateY}px)` },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: CFG.inDuration, easing: CFG.ease, fill: 'forwards' }
    ).finished.then(() => {
      para.style.opacity   = ''
      para.style.transform = ''
    })

    obs.disconnect()
  }, { threshold: 0.9 })

  obs.observe(para)
}

// ─── Hero video interactions ──────────────────────────────────────

function initVideoHero() {
  const hero = document.querySelector('[data-section="hero"]')
  if (!hero) return

  const videoInner = hero.querySelector('.video-inner')
  if (!videoInner) return

  const video = videoInner.querySelector('video')
  if (!video) return

  // Force frame loading — preload="metadata" shows nothing on Safari.
  video.preload = 'auto'
  video.load()

  video.style.opacity = '0'
  let videoShown = false
  const onFirstFrame = () => {
    if (videoShown) return
    videoShown = true
    video.removeEventListener('loadeddata', onFirstFrame)
    video.removeEventListener('canplay', onFirstFrame)
    const anim = video.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: CFG.inDuration, easing: CFG.ease }
    )
    anim.finished.then(() => { anim.cancel(); video.style.opacity = '' })
  }
  if (video.readyState >= 2) {
    onFirstFrame()
  } else {
    video.addEventListener('loadeddata', onFirstFrame)
    video.addEventListener('canplay', onFirstFrame)
  }

  let revealed = false

  videoInner.addEventListener('click', () => {
    if (!revealed) {
      revealed = true
      video.play()
      video.animate(
        [
          { filter: 'blur(20px)', transform: 'scale(1.25)' },
          { filter: 'blur(0px)',  transform: 'scale(1)'    },
        ],
        { duration: 800, easing: 'ease', fill: 'forwards' }
      )
    } else {
      video.paused ? video.play() : video.pause()
    }
  })

  // Mute / unmute button
  const muteBtn = document.querySelector('[data-controls="muted"]')
  if (muteBtn) {
    muteBtn.addEventListener('click', e => {
      e.stopPropagation()
      video.muted = !video.muted
      muteBtn.textContent = video.muted ? 'unmute' : 'mute'
    })
  }

  // Auto-pause + mute when overview or tabs is on screen
  function autoPause() {
    video.pause()
    video.muted = true
    if (muteBtn) muteBtn.textContent = 'unmute'
  }

  const offHeroObs = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) autoPause()
  }, { threshold: 0.1 })

  const overviewSection = document.querySelector('[data-section="overview"]')
  const tabsSection     = document.querySelector('[data-section="tabs"]')
  if (overviewSection) offHeroObs.observe(overviewSection)
  if (tabsSection)     offHeroObs.observe(tabsSection)
}
