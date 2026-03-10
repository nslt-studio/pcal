export function initInformation() {
  initHeadlineFade()
  initInfoButton()
}

// ─── Config ───────────────────────────────────────────────────────

const CFG = {
  ease: 'ease',
}

// ─── Headline: scroll-based scale+fade as page scrolls down ──────

function initHeadlineFade() {
  const headline = document.querySelector('[data-section="headline"]')
  if (!headline) return

  let ticking = false

  function update() {
    const scrollY   = window.scrollY
    const distance  = window.innerHeight * 0.25

    const progress = Math.max(0, Math.min(1, scrollY / distance))
    headline.style.opacity   = String(1 - progress)
    headline.style.transform = `scale(${1 - 0.05 * progress})`
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { update(); ticking = false })
      ticking = true
    }
  }, { passive: true })

  update()
}

// ─── Info button: scroll to bottom + .active class ───────────────

function initInfoButton() {
  const btn = document.querySelector('[data-button="information"]')
  if (!btn) return

  btn.addEventListener('click', () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })
  })

  let ticking = false

  function update() {
    btn.classList.toggle('active', window.scrollY > 0)
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { update(); ticking = false })
      ticking = true
    }
  }, { passive: true })

  update()
}
