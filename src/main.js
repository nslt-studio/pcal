import Swup from 'swup'
import { initHome } from './pages/home.js'
import { initInformation } from './pages/information.js'

const swup = new Swup()

function initPage() {
  const path = window.location.pathname

  if (path === '/' || path.includes('home')) {
    initHome()
  } else if (path.includes('information')) {
    initInformation()
  }
}

initPage()

swup.hooks.on('page:view', () => {
  initPage()
})
