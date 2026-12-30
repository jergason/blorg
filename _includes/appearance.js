(() => {
  const themeKey = 'interpreted-dance:appearance'
  const root = document.documentElement
  const system = matchMedia('(prefers-color-scheme: dark)')
  const repaint = () => window.dispatchEvent(new Event('themechange'))

  function applyTheme(value) {
    if (value === 'light' || value === 'dark') root.dataset.theme = value
    else delete root.dataset.theme
    repaint()
  }

  function restoreTheme() {
    try { applyTheme(localStorage.getItem(themeKey)) } catch {}
  }

  restoreTheme()
  system.onchange = () => { if (!root.dataset.theme) repaint() }
  window.addEventListener('storage', e => { if (e.key === themeKey || e.key === null) restoreTheme() })
  window.addEventListener('pageshow', e => { if (e.persisted) restoreTheme() })

  if ('showPopover' in HTMLElement.prototype) {
    document.addEventListener('DOMContentLoaded', installMenu)
  }

  function installMenu() {
    const stage = document.querySelector('.appearance')
    if (!stage) return
    stage.hidden = false
    const trigger = stage.querySelector('.switch')
    const menu = stage.querySelector('[popover]')
    const options = [...menu.children]

    function sync() {
      const mode = root.dataset.theme || 'system'
      const selected = options.find(button => button.value === mode)
      for (const button of options) button.setAttribute('aria-pressed', String(button === selected))
      const suffix = mode === 'system' ? (system.matches ? ' (dark)' : ' (light)') : ''
      trigger.title = 'Appearance, ' + selected.textContent.trim() + suffix
      trigger.setAttribute('aria-label', trigger.title)
      trigger.replaceChildren(selected.querySelector('svg').cloneNode(true))
    }

    for (const button of options) {
      button.onclick = () => {
        applyTheme(button.value)
        menu.hidePopover()
        trigger.focus({ preventScroll: true })
        stage.querySelector('[role=status]').textContent = trigger.title
        try {
          if (root.dataset.theme) localStorage.setItem(themeKey, root.dataset.theme)
          else localStorage.removeItem(themeKey)
        } catch {} // With storage disabled, the choice lasts until navigation.
      }
    }

    function position() {
      const { bottom, right } = stage.getBoundingClientRect()
      menu.style.top = scrollY + bottom + 10 + 'px'
      menu.style.right = root.clientWidth - right + 'px'
    }
    window.addEventListener('resize', () => { if (menu.matches(':popover-open')) position() })
    trigger.onclick = event => {
      event.preventDefault()
      menu.togglePopover()
      if (!menu.matches(':popover-open')) return
      position()
      menu.querySelector('[aria-pressed=true]').focus({ preventScroll: true })
    }
    stage.onkeydown = event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const i = options.indexOf(event.target)
      const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: options.length - 1 }[event.key]
      if (next === undefined || (i === -1 && !event.key.startsWith('Arrow'))) return
      event.preventDefault()
      if (i === -1) trigger.click()
      else options[(next + options.length) % options.length].focus({ preventScroll: true })
    }
    stage.addEventListener('focusout', ({ relatedTarget }) => {
      if (relatedTarget && !stage.contains(relatedTarget) && !relatedTarget.contains(stage)) menu.hidePopover()
    })
    window.addEventListener('themechange', sync)
    sync()
  }
})()
