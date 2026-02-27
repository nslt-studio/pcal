export function initHome() {
  initTabs()
  initButtonScroll()
  initSectionFade()
}

function initTabs() {
  const tabs = document.querySelectorAll('[data-tab]')
  const descriptions = document.querySelectorAll('[data-description]')

  if (!tabs.length) return

  function setActive(key) {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === key))
    descriptions.forEach(d => d.classList.toggle('active', d.dataset.description === key))
  }

  setActive(tabs[0].dataset.tab)

  tabs.forEach(tab => {
    tab.addEventListener('click', () => setActive(tab.dataset.tab))
  })
}

function initButtonScroll() {
  document.querySelectorAll('[data-button]').forEach(btn => {
    const target = document.querySelector(`[data-section="${btn.dataset.button}"]`)
    if (!target) return
    btn.addEventListener('click', () => target.scrollIntoView({ behavior: 'smooth' }))
  })
}

function initSectionFade() {
  const sections = Array.from(document.querySelectorAll('[data-section]'))

  if (sections.length < 2) return

  let ticking = false

  function update() {
    sections.forEach((section, i) => {
      if (i === sections.length - 1) return
      const curr = section.getBoundingClientRect()
      const nextTop = sections[i + 1].getBoundingClientRect().top
      const progress = Math.max(0, Math.min(1, (curr.bottom - nextTop) / curr.height))
      section.style.opacity = 1 - progress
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
