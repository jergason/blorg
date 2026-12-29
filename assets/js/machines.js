import { motion } from './lettering.js'
import { releasePugs } from './pugs.js'

export function machines({ showError, dent, status }) {
  const gallery = document.querySelector('.drawing-plate')
  const small = matchMedia('(max-width:760px)')
  const figures = [...gallery.querySelectorAll('.figure')]
  const gloveButton = gallery.querySelector('[data-machine="glove"]')
  const punchLabel = gloveButton.querySelector('span')
  const cabinet = gallery.querySelector('[data-machine="http"]')
  const cabinetLabel = cabinet.querySelector('span')
  const stealLabel = cabinetLabel.textContent
  const animations = new Set()
  let selected = 0,
    total = 0,
    stamp = 0

  function display(n) {
    stop()
    if (cabinet.classList.contains('empty')) setMissing(false, false)
    const count = figures.length
    selected = (n + count) % count
    const current = figures[selected]
    const sketch = current.querySelector('img')
    if (sketch) sketch.loading = 'eager'
    figures.forEach((figure) => (figure.hidden = figure !== current))
    delete punchLabel.dataset.hits
    if (!gallery.hidden) {
      const description = sketch ? sketch.alt : current.querySelector('.device span').textContent
      status.textContent = description + '. ' + current.querySelector('.source').textContent
    }
  }

  function setMissing(gone, animate = true) {
    cabinet.classList.toggle('empty', gone)
    cabinetLabel.textContent = gone ? 'Return HTTP' : stealLabel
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
  function strike() {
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
      punchLabel.dataset.hits = total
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
  gloveButton.onclick = strike
  cabinet.onclick = () => setMissing(!cabinet.classList.contains('empty'))
  gallery.querySelector('[data-machine="pugs"]').onclick = () => {
    releasePugs(5)
    status.textContent = 'Five pugs released.'
  }
  gallery.querySelector('[data-next]').onclick = () => display(selected + 1)
  gallery.querySelector('[data-prev]').onclick = () => display(selected - 1)
  motion.addEventListener('change', stop)
  small.addEventListener('change', stop)
  display(location.hash === '#http' ? figures.indexOf(cabinet.closest('.figure')) : 0)
  gallery.hidden = false
}
