const talk = document.querySelector('.talk')
const passages = [...talk.querySelectorAll('.passage')]
const deck = talk.querySelector('.deck')
const projector = deck.querySelector('.projector')
const back = deck.querySelector('[data-back]')
const next = deck.querySelector('[data-next]')
const ticks = deck.querySelector('.ticks')
const last = passages.length - 1
const number = n => String(n).padStart(2, '0')

for (const passage of passages) ticks.append(document.createElement('i'))

let current = -1
let stops = []

function show(index) {
  if (index === current) return
  passages[current]?.classList.remove('current')
  ticks.children[current]?.classList.remove('current')
  current = index
  passages[index].classList.add('current')
  ticks.children[index].classList.add('current')
  projector.replaceChildren(passages[index].querySelector('.slide').cloneNode(true))
  deck.querySelector('.position').textContent = `${number(index + 1)} / ${number(passages.length)}`
  back.disabled = index === 0
  next.disabled = index === last
}

function follow() {
  if (stops.length) show(Math.max(0, stops.findLastIndex(y => y <= scrollY + 1)))
}

function measure() {
  if (!deck.offsetWidth) {
    stops = []
    return
  }
  // Advance as the next passage enters the reading area. Leave room to
  // reach the first and last passages even on unusually tall screens.
  const end = document.documentElement.scrollHeight - innerHeight
  const step = Math.min(48, end / last)
  stops = passages.map((passage, i) => {
    const y = passage.getBoundingClientRect().top + scrollY - innerHeight * .38
    return Math.min(end - step * (last - i), Math.max(i * step, y))
  })
  follow()
}

back.onclick = () => window.scrollTo(0, stops[current - 1])
next.onclick = () => window.scrollTo(0, stops[current + 1])
deck.hidden = false
measure()
new ResizeObserver(measure).observe(document.body)
window.addEventListener('resize', measure)
window.addEventListener('scroll', follow, { passive: true })

const lightbox = talk.querySelector('dialog')
talk.addEventListener('click', event => {
  const link = event.target.closest('.enlarge')
  if (!link || !lightbox.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  lightbox.querySelector('img')?.remove()
  lightbox.append(link.querySelector('img').cloneNode(true))
  lightbox.showModal()
})
lightbox.onclick = () => lightbox.close()
