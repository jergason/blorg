import { motion } from './lettering.js'
import { randomStream } from './life.js'

export function releasePugs(count) {
  const yard = document.querySelector('.yard')
  const template = document.querySelector('#pug')
  const random = randomStream(130 + count)
  const colors = ['#d9aa78', '#f0cc93', '#bb8c5b', '#9c9184']
  if (!motion.matches || yard.childElementCount > 36) yard.replaceChildren()
  const pack = Array.from({ length: count }, (_, i) => {
    const dog = document.createElement('span')
    dog.append(template.content.cloneNode(true))
    dog.style.cssText =
      '--fur:' +
      colors[i % 4] +
      ';--scale:' +
      (0.65 + random() * 0.6) +
      ';--lane:' +
      Math.floor(random() * 4) +
      ';--delay:' +
      i * 80 +
      'ms;--duration:' +
      (2200 + random() * 1100) +
      'ms;--spot:' +
      ((i + 1) / (count + 1)) * 88 +
      '%'
    dog.onanimationend = (event) => {
      if (event.target === dog) dog.remove()
    }
    return dog
  })
  yard.append(...pack)
  setTimeout(() => pack.forEach((dog) => dog.remove()), 5500)
}
