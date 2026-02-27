export function initHome() {
  initTabs()
  initButtonScroll()
  initSectionFade()
  initOverviewText()
}

// ─── Config ───────────────────────────────────────────────────────

const CFG = {
  inDuration:  450,   // ms — fade in + translateY
  outDuration: 450,   // ms — fade out only
  translateY:  40,    // px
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

// ─── Section fade + scale ─────────────────────────────────────────

function initSectionFade() {
  const sections = Array.from(document.querySelectorAll('[data-section]'))
  if (sections.length < 2) return

  let ticking = false

  function update() {
    sections.forEach((section, i) => {
      if (i === sections.length - 1) return
      const curr    = section.getBoundingClientRect()
      const nextTop = sections[i + 1].getBoundingClientRect().top
      const progress = Math.max(0, Math.min(1, (curr.bottom - nextTop) / curr.height))
      section.style.opacity   = 1 - progress
      section.style.transform = `scale(${1 - progress * 0.1})`
    })
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { update(); ticking = false })
      ticking = true
    }
  }, { passive: true })

  update()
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
