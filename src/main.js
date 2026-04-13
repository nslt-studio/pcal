import Swup from 'swup'
import SwupJsPlugin from '@swup/js-plugin'
import Lenis from '@studio-freight/lenis'
import { initHome } from './pages/home.js'
import { initInformation } from './pages/information.js'

// ─── Lenis ────────────────────────────────────────────────────────

const lenis = new Lenis()

;(function raf(time) {
  lenis.raf(time)
  requestAnimationFrame(raf)
})(performance.now())

// ─── Helpers ──────────────────────────────────────────────────────

const delay = ms => new Promise(r => setTimeout(r, ms))

const animEl = (el, from, to, duration, fill = 'forwards') =>
  el.animate([from, to], { duration, easing: 'ease', fill }).finished

// ─── Loader ───────────────────────────────────────────────────────

let loaderDone = false

const IN  = { from: { opacity: 0, transform: 'translateY(10px)'  }, to: { opacity: 1, transform: 'translateY(0px)'   } }
const OUT = { from: { opacity: 1 }, to: { opacity: 0 } }

async function runLoader() {
  if (loaderDone) return

  const loader = document.querySelector('.loader')
  if (!loader) { loaderDone = true; return }

  const el01 = loader.querySelector('[data-loader="01"]')
  const el02 = loader.querySelector('[data-loader="02"]')

  document.body.style.overflow = 'hidden'

  // t=600ms — 01 in (300ms) → visible 1000ms → out
  await delay(600)
  await animEl(el01, IN.from, IN.to, 300)
  await delay(1000)
  animEl(el01, OUT.from, OUT.to, 300)           // no await

  // 02 in (300ms) → visible 1000ms → out
  await delay(300)
  await animEl(el02, IN.from, IN.to, 300)
  await delay(1000)
  await animEl(el02, OUT.from, OUT.to, 300)

  // t=+300ms — loader fade out then remove
  await delay(300)
  await animEl(loader, { opacity: 1 }, { opacity: 0 }, 300)

  loader.remove()
  document.body.style.overflow = ''
  loaderDone = true
}

// ─── Page init ────────────────────────────────────────────────────

function initPage() {
  const path = window.location.pathname

  if (path === '/' || path.includes('home')) {
    initHome()
  } else if (path.includes('information')) {
    initInformation()
  }
}

// ─── Active nav link (w-current) ──────────────────────────────────

function updateCurrentLinks() {
  const path = window.location.pathname
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href')
    const match =
      href === path ||
      (href === '/' && (path === '/' || path.includes('home'))) ||
      (href !== '/' && path.includes(href))
    a.classList.toggle('w--current', match)
  })
}

// ─── Swup ─────────────────────────────────────────────────────────

const FADE_DURATION = 300

const swup = new Swup({
  plugins: [
    new SwupJsPlugin({
      animations: [
        {
          from: '(.*)',
          to: '(.*)',
          out: done => {
            const el = document.querySelector('#swup')
            if (!el) { done(); return }
            el.animate(
              [{ opacity: 1 }, { opacity: 0 }],
              { duration: FADE_DURATION, easing: 'ease', fill: 'forwards' }
            ).finished.then(done)
          },
          in: done => {
            const el = document.querySelector('#swup')
            if (!el) { done(); return }
            const anim = el.animate(
              [{ opacity: 0 }, { opacity: 1 }],
              { duration: FADE_DURATION, easing: 'ease' }
            )
            anim.finished.then(() => { anim.cancel(); done() })
          },
        },
      ],
    }),
  ],
})

runLoader()
initPage()
updateCurrentLinks()

swup.hooks.on('page:view', () => {
  lenis.scrollTo(0, { immediate: true })
  initPage()
  updateCurrentLinks()
})
