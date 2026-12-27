import stack from './stack.svg?raw'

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
  const vue = active === 'vue'
  const pkg = vue ? 'yuani-vue' : 'yuani-react'
  const file = vue ? 'yuani-vue.tgz' : 'yuani.tgz'
  choices.forEach(button => button.setAttribute('aria-pressed', button.dataset.framework === active))
  $('.framework').dataset.selected = active
  $('#filename').textContent = file
  document.querySelectorAll('.download').forEach(link => {
    link.href = 'https://github.com/super-Yuan/yuani/releases/latest/download/' + file
    link.title = '下载 ' + file
  })
  $('#usage').textContent = vue
    ? '在 Vue 3.5 的 <script setup> 中引入开关组件'
    : '在 React 19 的 JSX 或 TSX 文件中引入开关组件'
  $('#install span').textContent = pkg
  $('#snippet span').textContent = "'" + pkg + "/ui/Switch'"
  if (state.motion && !motionPreference.matches) {
    for (const el of document.querySelectorAll('.steps code, #controls')) {
      el.getAnimations().forEach(animation => animation.cancel())
      el.animate([{ transform: 'translateY(4px)', opacity: 0.55 }, { transform: 'none', opacity: 1 }],
        { duration: 290, easing: 'cubic-bezier(.2,.8,.2,1)' })
    }
  }
}
for (const button of choices) {
  const { framework } = button.dataset
  // Keyboard and pointer users get the same head start with the built page.
  button.onpointerenter = button.onfocus = () => {
    if (active !== framework) load[framework]().catch(() => {}) // A click retries and reports failures.
  }
  button.onclick = () => select(framework)
}
select('react')
// Vite serves the Vue sources as several requests in dev. Start them in
// parallel with React so the first switch does not wait for that waterfall.
if (import.meta.env.DEV) load.vue().catch(() => {})

for (const button of document.querySelectorAll('.snippet button')) {
  const icon = button.querySelector('use')
  const code = button.previousElementSibling
  let reset
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent)
      clearTimeout(reset)
      icon.setAttribute('href', '#check')
      announce('已复制' + button.getAttribute('aria-label').slice(2))
      reset = setTimeout(() => icon.setAttribute('href', '#copy'), 1600)
    } catch {
      const range = document.createRange()
      range.selectNodeContents(code)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      announce('已选中，请手动复制')
    }
  }
}
