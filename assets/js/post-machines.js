import { motion } from './lettering.js'
import { releasePugs } from './pugs.js'

function buttonFor(element) {
  const button = document.createElement('button')
  element.replaceWith(button)
  button.append(element)
  return button
}

function inbox(dialog) {
  const words = document.querySelector('#rectangles')
  const picture = document.querySelector('.prose img[src$="/skull.png"]')
  if (!words || !picture) return
  const drawing = buttonFor(picture)
  drawing.className = 'skull-button'
  drawing.setAttribute('aria-label', 'Check your inbox. ' + picture.alt)
  const rectangle = buttonFor(words)
  rectangle.className = 'rectangle'
  for (const trigger of [drawing, rectangle]) {
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.onclick = () => dialog.showModal()
  }
  dialog.querySelector('.close-mail').onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }

  const unread = [8000, 7999, 7998, 7996, 7980, 7852, 6828, 3178, 43, 0]
  const button = dialog.querySelector('.mailbutton')
  let turn = 0
  button.onclick = () => {
    turn = (turn + 1) % unread.length
    const count = unread[turn]
    dialog.querySelector('output').textContent = count
      ? count.toLocaleString('en-US') + ' unread'
      : '43 of those were important.'
    button.textContent = count ? 'Mark as read' : 'Undo'
  }
}

function testPugs(steps) {
  const status = document.createElement('span')
  status.className = 'sr'
  status.setAttribute('role', 'status')
  document.body.append(status)
  let total = 0
  steps.forEach((step, i) => {
    const button = buttonFor(step)
    if (!i) button.id = 'pugs'
    button.onclick = () => {
      const count = Math.min(total * 3 + 1, 18)
      total += count
      releasePugs(count)
      status.textContent = total + (total === 1 ? ' pug released' : ' pugs released')
    }
  })
}

function punch(words) {
  document.querySelectorAll('blockquote p > em:first-child').forEach((who) => {
    const punctuation = who.nextSibling
    if (who !== who.parentElement.firstChild || !punctuation?.data?.startsWith(':')) return
    punctuation.splitText(1)
    who.append(punctuation)
    who.closest('blockquote').className = 'speech'
  })
  const target = document.querySelector('.speech')
  if (!target) return
  const button = buttonFor(words)
  button.className = 'glove-word'
  button.onclick = () => {
    if (!motion.matches) {
      target.classList.toggle('dented')
      return
    }
    const rect = target.getBoundingClientRect()
    const glove = document.createElement('div')
    glove.className = 'glove-imprint'
    glove.append(document.querySelector('#punch').content.cloneNode(true))
    glove.style.top = Math.max(52, rect.top + rect.height / 2) + 'px'
    glove.style.left = Math.min(innerWidth - 85, rect.right - 48) + 'px'
    document.body.append(glove)
    const path = ['translate(55%,-50%)', 'translate(0,-50%)', 'translate(55%,-50%)']
    glove.animate({ transform: path, opacity: [0, 1, 0] }, 350).onfinish = () => glove.remove()
    target.animate(
      { transform: ['translateX(-12px)', 'translateX(3px)', 'none'] },
      { delay: 160, duration: 190 },
    )
  }
}

document.querySelectorAll('.post-inbox').forEach(inbox)
document.querySelectorAll('#glove').forEach(punch)
const steps = document.querySelectorAll('.release')
if (steps.length) testPugs(steps)
