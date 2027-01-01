import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)

// PWA: service worker + install button
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}) })
}
const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone
let deferred = null
function showInstall(label, onClick) {
  if (standalone || document.getElementById('saa-install')) return
  const b = document.createElement('button')
  b.id = 'saa-install'
  b.textContent = label
  b.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:9999;background:#047857;color:#fff;border:none;border-radius:999px;padding:12px 18px;font:700 14px Inter,system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer'
  b.onclick = () => onClick(b)
  document.body.appendChild(b)
}
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferred = e
  showInstall('⬇ Install app', async b => { deferred.prompt(); await deferred.userChoice; deferred = null; b.remove() })
})
window.addEventListener('appinstalled', () => { document.getElementById('saa-install')?.remove() })
// iPhone/iPad Safari has no install prompt: show a hint once
if (!standalone && /iphone|ipad|ipod/i.test(navigator.userAgent) && !localStorage.getItem('saa_ios_hint')) {
  showInstall('⬇ Install app', b => { alert('Tap the Share button, then "Add to Home Screen".'); try { localStorage.setItem('saa_ios_hint', '1') } catch (e) {} b.remove() })
}
