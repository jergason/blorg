import { motion } from './lettering.js'
import { releasePugs } from './pugs.js'

export function machines({ showError, dent, status }) {
  const gallery = document.querySelector('.drawing-plate')
  const small = matchMedia('(max-width:760px)')
  const firstYear = document.querySelector('.year')
  const header = gallery.parentElement
  function place() {
    if (small.matches && firstYear) firstYear.after(gallery)
    else header.append(gallery)
  }
  place()
  small.addEventListener('change', place)

  const figures = [...gallery.querySelectorAll('.device,.drawing')]
  const action = gallery.querySelector('.actuate')
  const caption = gallery.querySelector('.figures span')
  const sources = gallery.querySelectorAll('[data-source]')
  const glove = figures[0]
  const cabinet = gallery.querySelector('[data-machine="http"]')
  const animations = new Set()
  let selected = 0,
    total = 0,
    stamp = 0

  function display(n) {
    stop()
    if (gallery.classList.contains('empty')) setMissing(false, false)
    const count = figures.length
    selected = (n + count) % count
    const current = figures[selected]
    const kind = current.dataset.machine
    const sketch = current.querySelector('img')
    if (sketch) sketch.loading = 'eager'
    figures.forEach((figure) => (figure.hidden = figure !== current))
    sources.forEach((link) => (link.hidden = link.dataset.source !== kind))
    delete glove.dataset.hits
    action.hidden = !kind
    if (kind) action.textContent = current.dataset.action
    gallery.classList.toggle('http-case', current === cabinet)
    caption.classList.toggle('sr', Boolean(kind))
    caption.textContent = kind
      ? current.getAttribute('aria-label')
      : 'Fig. ' + String(selected + 1).padStart(2, '0') + ' / ' + String(count).padStart(2, '0')
  }

  function setMissing(gone, animate = true) {
    gallery.classList.toggle('empty', gone)
    action.textContent = gone ? 'Put' : 'Delete'
    cabinet.setAttribute('aria-label', action.textContent + ' the aluminum block marked HTTP — 13 · Al')
    showError(gone, animate)
  }

  const stop = () => {
    stamp++
    animations.forEach((a) => a.cancel())
    animations.clear()
  }
  const animate = (el, frames, ms) => {
    const animation = el.animate(frames, { duration: ms, easing: 'linear' })
    animations.add(animation)
    animation.onfinish = () => animations.delete(animation)
    return animation
  }
  function strike(gloveButton) {
    stop()
    total++
    const turn = stamp
    const target =
      document.querySelector(small.matches ? '.period h2 canvas' : '.edit-name canvas') ||
      document.querySelector('.period h2')
    const rect = target.getBoundingClientRect()
    const svg = gloveButton.querySelector('svg')
    const glove = svg.querySelector('.fist')
    const start = glove.getBoundingClientRect()
    const reach = start.left - rect.right + rect.width * (small.matches ? 0.25 : 0.13)
    const scale = svg.getScreenCTM().a
    const lift = rect.top + rect.height * (small.matches ? 0.5 : 0.67) - (start.top + start.height / 2)
    const impact = () => {
      if (turn !== stamp || !target.isConnected) return
      if (small.matches) {
        if (motion.matches) document.querySelector('.replay-year')?.click()
      } else {
        dent()
      }
      status.textContent = 'Punch ' + total + '.'
      if (motion.matches) {
        animate(
          target,
          [{ transform: 'translateX(-5px)' }, { transform: 'translateX(2px)' }, { transform: 'none' }],
          170,
        )
        const point = rect.right - rect.width * (small.matches ? 0.25 : 0.13)
        for (let i = 0; i < 15; i++) {
          const bit = document.createElement('i')
          bit.className = 'flying-cell'
          const size = Math.max(3, rect.height / 22)
          bit.style.cssText =
            'left:' +
            point +
            'px;top:' +
            (rect.top + rect.height * 0.63) +
            'px;width:' +
            size +
            'px;height:' +
            size +
            'px'
          gallery.append(bit)
          const dx = -(2 + Math.random() * 9) * size
          const dy = (Math.random() - 0.58) * 14 * size
          const flight = animate(
            bit,
            [
              { transform: 'translate(0,0)' },
              { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + i * 30 + 'deg)', offset: 0.72 },
              { transform: 'translate(' + dx * 1.18 + 'px,' + (dy + size * 3) + 'px)', opacity: 0 },
            ],
            210 + Math.random() * 85,
          )
          flight.finished.then(
            () => bit.remove(),
            () => bit.remove(),
          )
        }
      }
    }
    if (!motion.matches) {
      impact()
      gloveButton.dataset.hits = total
      return
    }
    const frames = [
      [0, 0],
      [0.2, -0.1],
      [0.42, 1],
      [0.55, 0.94],
      [0.84, -0.035],
      [1, 0],
    ]
    const movement = frames.map(([offset, k]) => ({
      offset,
      transform: 'translate(' + (-reach * k) / scale + 'px,' + (lift * k) / scale + 'px)',
    }))
    animate(glove, movement, 290)
    for (const el of svg.querySelectorAll('.spring,.punch-rod')) {
      animate(
        el,
        frames.map(([offset, k]) => ({
          offset,
          transform:
            'skewY(' +
            Math.atan2(-lift * k, 78 * scale + reach * k) +
            'rad) scaleX(' +
            (1 + (reach * k) / scale / 78) +
            ')',
        })),
        290,
      )
    }
    setTimeout(impact, 120)
  }
  glove.onclick = () => strike(glove)
  cabinet.onclick = () => setMissing(!gallery.classList.contains('empty'))
  gallery.querySelector('[data-machine="pugs"]').onclick = () => {
    releasePugs(5)
    status.textContent = 'Five pugs released.'
  }
  action.onclick = () => figures[selected].click()
  gallery.querySelector('[data-next]').onclick = () => display(selected + 1)
  gallery.querySelector('[data-prev]').onclick = () => display(selected - 1)
  motion.addEventListener('change', stop)
  small.addEventListener('change', stop)
  display(location.hash === '#http' ? figures.indexOf(cabinet) : 0)
  gallery.hidden = false
}
