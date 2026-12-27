import stack from './stack.svg?raw'
import {
  frameworks, managers, installCommand, componentImport, readManager, saveManager, subscribeManager,
} from '../install.mjs'

const $ = selector => document.querySelector(selector)
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const state = { spacing: '分层', options: ['合拢', '分层', '展开'], motion: !motionPreference.matches }

$('#version').textContent = 'v' + __VERSION__
if (__WEBSITE__) {
  $('#website').href = new URL('#home', __WEBSITE__).href
  $('#website').hidden = false
}
// Only the bundled illustration is inline, so its layers can move independently.
$('#stack').innerHTML = stack

let controls
function change(patch) {
  Object.assign(state, patch)
  $('.art').dataset.spacing = state.spacing
  document.documentElement.classList.toggle('still', !state.motion)
  controls?.render()
}
change({})
motionPreference.addEventListener('change', event => {
  if (event.matches) change({ motion: false })
})

let timer
function announce(message) {
  clearTimeout(timer)
  $('#notice').textContent = message
  timer = setTimeout(() => { $('#notice').textContent = '' }, 2000)
}

function reveal(selector) {
  if (!state.motion || motionPreference.matches) return
  for (const el of document.querySelectorAll(selector)) {
    el.getAnimations().forEach(animation => animation.cancel())
    el.animate([{ transform: 'translateY(4px)', opacity: 0.55 }, { transform: 'none', opacity: 1 }],
      { duration: 290, easing: 'cubic-bezier(.2,.8,.2,1)' })
  }
}

// Highlight only keywords and paths. The copied line stays identical to the shared command.
function showLine(code, line) {
  if (code.textContent === line) return
  code.replaceChildren(...line.split(/(^\w+|\bfrom\b|'[^']*')/).map((part, i) => {
    if (i % 2 === 0) return part
    const token = document.createElement(part.startsWith("'") ? 'span' : 'b')
    token.textContent = part
    return token
  }))
  code.nextElementSibling.querySelector('use').setAttribute('href', '#copy')
}

const picker = $('#managers')
picker.style.setProperty('--count', managers.length)
const buttons = managers.map((name, index) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.dataset.manager = name
  button.textContent = name
  button.setAttribute('role', 'radio')
  button.setAttribute('aria-controls', 'install')
  button.onclick = () => saveManager(name)
  button.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const next = {
      Home: 0, End: managers.length - 1,
      ArrowRight: index + 1, ArrowDown: index + 1,
      ArrowLeft: index - 1, ArrowUp: index - 1,
    }[event.key]
    if (!Number.isInteger(next)) return
    event.preventDefault()
    const target = buttons[(next + buttons.length) % buttons.length]
    target.focus({ preventScroll: true })
    target.click()
  }
  picker.append(button)
  return button
})

function showInstall(target) {
  const manager = readManager()
  picker.style.setProperty('--selected', managers.indexOf(manager))
  for (const button of buttons) {
    const selected = button.dataset.manager === manager
    button.setAttribute('aria-checked', selected)
    button.tabIndex = selected ? 0 : -1
  }
  showLine($('#install'), installCommand(target, manager))
}

function showPackage(target) {
  const { archive, version } = frameworks[target]
  $('#filename').textContent = archive
  document.querySelectorAll('.download').forEach(link => {
    link.href = 'https://github.com/super-Yuan/yuani/releases/latest/download/' + archive
    link.title = '下载 ' + archive
  })
  const where = target === 'vue' ? '<script setup>' : 'JSX 或 TSX 文件'
  $('#usage').textContent = '在 ' + version + ' 的 ' + where + ' 中引入开关组件'
  showInstall(target)
  showLine($('#snippet'), componentImport(target, 'Switch'))
}

const choices = document.querySelectorAll('[data-framework]')
const load = {
  react: () => import('./react.js'),
  vue: () => import('./vue.js'),
}
let active, requested
async function select(framework) {
  requested = framework
  if (active === framework) return
  try {
    const { mount } = await load[framework]()
    if (requested !== framework || active === framework) return
    controls?.unmount()
    controls = mount($('#controls'), state, change)
    controls.render()
  } catch (error) {
    console.error(error)
    announce('控件加载失败，请重新选择框架')
    return
  }
  active = framework
  choices.forEach(button => button.setAttribute('aria-pressed', button.dataset.framework === active))
  $('.framework').dataset.selected = active
  showPackage(active)
  reveal('.steps code, #controls')
}
for (const button of choices) {
  const { framework } = button.dataset
  // Keyboard and pointer users get the same head start with the built page.
  button.onpointerenter = button.onfocus = () => {
    if (active !== framework) load[framework]().catch(() => {}) // A click retries and reports failures.
  }
  button.onclick = () => select(framework)
}
// Installation instructions and download links are ready before the first framework loads.
showPackage('react')
const unsubscribe = subscribeManager(() => {
  showInstall(active ?? 'react')
  reveal('#install')
})
if (import.meta.hot) import.meta.hot.dispose(unsubscribe)
select('react')
// Vite serves the Vue sources as several requests in dev. Start them in
// parallel with React so the first switch does not wait for that waterfall.
if (import.meta.env.DEV) load.vue().catch(() => {})

for (const button of document.querySelectorAll('.snippet button')) {
  const icon = button.querySelector('use')
  const code = button.previousElementSibling
  let reset
  button.onclick = async () => {
    const line = code.textContent
    try {
      await navigator.clipboard.writeText(line)
      if (line !== code.textContent) return
      clearTimeout(reset)
      icon.setAttribute('href', '#check')
      announce('已复制' + button.getAttribute('aria-label').slice(2))
      reset = setTimeout(() => icon.setAttribute('href', '#copy'), 1600)
    } catch {
      if (line !== code.textContent) return
      const range = document.createRange()
      range.selectNodeContents(code)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      announce('已选中，请手动复制')
    }
  }
}
