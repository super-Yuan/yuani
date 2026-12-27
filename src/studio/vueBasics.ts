import { componentImports } from './importDocs.ts'
// Preview, documentation and project downloads all use the same editable Vue source.
type Example = {
  components: string[]
  icons: string[]
  setup: string
  body: string
  style: string
  attributes?: string
}

const examples: Record<string, Example> = {
  PublishReport: {
    components: ['Badge', 'Button'],
    icons: ['ChartNoAxesColumn', 'LoaderCircle', 'Send', 'Undo2'],
    setup: `const summary = [['有效反馈', 186], ['改进建议', 24], ['已采纳', 9]] as const
const phases = {
  draft: { status: '草稿', tone: 'neutral', caption: '仅自己可见', action: '发布周报', icon: Send },
  sending: { status: '发布中', tone: 'primary', caption: '正在同步…', action: '正在发布', icon: LoaderCircle },
  sent: { status: '已发布', tone: 'success', caption: '团队成员可见', action: '撤回发布', icon: Undo2 },
} as const
const phase = ref<keyof typeof phases>('draft')
const current = computed(() => phases[phase.value])
const busy = computed(() => phase.value === 'sending')
let timer: number | undefined

function publish() {
  if (busy.value) return
  if (phase.value === 'sent') {
    phase.value = 'draft'
    return
  }
  // 用定时器模拟团队空间的发布请求。
  phase.value = 'sending'
  timer = window.setTimeout(() => { phase.value = 'sent' }, 1600)
}
onBeforeUnmount(() => window.clearTimeout(timer))`,
    body: `    <div class="row">
      <ChartNoAxesColumn class="report-icon" :size="22" aria-hidden="true" />
      <div class="title">
        <strong>产品体验周报</strong>
        <div><small>设计团队 · 第 24 期</small></div>
      </div>
      <Badge role="status" :tone="current.tone">{{ current.status }}</Badge>
    </div>
    <dl>
      <div v-for="[label, count] in summary" :key="label">
        <dt>{{ label }}</dt><dd>{{ count }}</dd>
      </div>
    </dl>
    <div class="row actions">
      <small>{{ current.caption }}</small>
      <Button :variant="phase === 'sent' ? 'secondary' : 'primary'" :disabled="busy" :aria-busy="busy" @click="publish">
        <component :is="current.icon" :size="16" :class="{ spinning: busy }" aria-hidden="true" />
        {{ current.action }}
      </Button>
    </div>`,
    style: `.example { display: grid; gap: var(--yuani-space-5) }
.row { display: flex; align-items: center; flex-wrap: wrap; gap: var(--yuani-space-2) }
.report-icon { box-sizing: content-box; padding: 8px; background: var(--yuani-primary-soft);
  color: var(--yuani-primary); border-radius: var(--yuani-radius-md) }
.title { flex: 1 0 auto }
.actions { justify-content: space-between }
strong { font-size: var(--yuani-text-lg) }
small { font-size: var(--yuani-text-sm); color: var(--yuani-muted) }
dl { display: grid; grid-template-columns: repeat(3, 1fr); margin: 0;
  border-bottom: 1px solid var(--yuani-border); padding-bottom: var(--yuani-space-5) }
dt { color: var(--yuani-muted); font-size: var(--yuani-text-xs) }
dd { font: inherit; font-size: var(--yuani-text-xl); font-weight: 650; margin: 4px 0 0 }
@media (prefers-reduced-motion: no-preference) {
  .spinning { animation: report-spin 800ms linear infinite }
  @keyframes report-spin { to { transform: rotate(360deg) } }
}`,
  },
  MemberSearch: {
    components: ['Input'],
    icons: ['Check', 'Search', 'SearchX', 'X'],
    setup: `const members = [
  { name: '林知夏', role: '产品设计师', tone: 'primary' },
  { name: '周言', role: '交互设计师', tone: 'success' },
  { name: '陈一舟', role: '用户研究员', tone: 'warning' },
]
const id = useId()
const field = useTemplateRef<HTMLDivElement>('field')
const query = ref('')
const selected = ref(members[0].name)
const results = computed(() => members.filter(m => (m.name + m.role).includes(query.value.trim())))

function clear() {
  query.value = ''
  field.value?.querySelector('input')?.focus()
}

function escape(event: KeyboardEvent) {
  if (event.key === 'Escape' && !event.isComposing) clear()
}`,
    body: `    <div class="yuani-field">
      <div class="yuani-field-heading">
        <label :for="id">选择协作者</label>
        <span class="selection" role="status">已选 {{ selected }}</span>
      </div>
      <div ref="field" class="search">
        <Search class="search-icon" aria-hidden="true" :size="16" />
        <Input :id="id" v-model="query" placeholder="搜索姓名或职位" style="padding-inline: 36px" @keydown="escape" />
        <button v-if="query" type="button" class="action clear" aria-label="清空搜索" @click="clear">
          <X aria-hidden="true" :size="16" />
        </button>
      </div>
    </div>
    <div class="results" role="group" aria-label="匹配的成员">
      <button v-for="person in results" :key="person.name" class="action" type="button"
        :aria-pressed="selected === person.name" @click="selected = person.name">
        <span class="avatar" aria-hidden="true" :style="{
          background: 'var(--yuani-' + person.tone + '-soft)',
          color: 'var(--yuani-' + person.tone + '-text, var(--yuani-primary))',
        }">{{ person.name[0] }}</span>
        <span class="person">
          <strong>{{ person.name }}</strong>
          <span>{{ person.role }}</span>
        </span>
        <Check v-if="selected === person.name" class="check" aria-hidden="true" :size="17" />
      </button>
      <div v-if="!results.length" class="empty" role="status">
        <SearchX :size="24" aria-hidden="true" /> 未找到匹配的成员
      </div>
    </div>`,
    style: `.example { display: grid; gap: 12px }
.selection { color: var(--yuani-muted); font-size: 13px }
.search { position: relative; display: flex; align-items: center }
.search-icon { position: absolute; left: 12px; pointer-events: none }
.results { display: grid; min-height: 182px; gap: 4px; align-content: start }
.action { display: flex; align-items: center; gap: 12px; padding: 8px 12px;
  background: none; color: inherit; border: 0; border-radius: var(--yuani-radius-md);
  font: inherit; cursor: pointer; text-align: left }
.clear { position: absolute; right: 4px; padding: 6px }
.action:hover { background: var(--yuani-canvas) }
.action[aria-pressed=true] { background: var(--yuani-primary-soft); color: var(--yuani-primary) }
.action:focus-visible { outline: 2px solid var(--yuani-primary); outline-offset: 2px }
.avatar { width: 36px; line-height: 36px; text-align: center; border-radius: 50%;
  box-shadow: 0 0 0 2px var(--yuani-surface) }
.person { display: grid; flex: 1; gap: 2px }
.person span { color: var(--yuani-muted); font-size: 12px }
.empty { display: grid; justify-items: center; gap: 12px; padding-top: 52px; color: var(--yuani-muted) }
@media (prefers-reduced-motion: no-preference) {
  .action { transition: background-color var(--yuani-duration-base), color var(--yuani-duration-base) }
  .check { animation: member-check var(--yuani-duration-base) var(--yuani-ease-out) }
  @keyframes member-check { from { opacity: 0; scale: .65 } }
}`,
  },
  WorkspaceName: {
    components: ['Button', 'Input'],
    icons: ['Check', 'Layers'],
    setup: `const id = useId()
const field = useTemplateRef<HTMLDivElement>('field')
const saved = ref('产品体验组')
const name = ref(saved.value)
const touched = ref(false)
const done = ref(false)
const trimmed = computed(() => name.value.trim())
const error = computed(() =>
  !trimmed.value ? '请输入空间名称' : trimmed.value.length < 2 ? '名称至少需要 2 个字符' : '')
const invalid = computed(() => touched.value && !!error.value)
const dirty = computed(() => name.value !== saved.value)

function focusName() {
  field.value?.querySelector('input')?.focus()
}

function undo() {
  name.value = saved.value
  touched.value = false
  focusName()
}

function save() {
  touched.value = true
  if (error.value) return focusName()
  name.value = saved.value = trimmed.value
  done.value = true
}`,
    body: `    <form novalidate @submit.prevent="save">
      <div class="heading">
        <Layers class="workspace-icon" aria-hidden="true" :size="21" />
        <div>
          <div>当前空间</div>
          <strong>{{ saved }}</strong>
        </div>
      </div>
      <div ref="field" class="yuani-field">
        <div class="yuani-field-heading">
          <label :for="id">空间名称</label>
          <span class="count">{{ name.length }} / 20</span>
        </div>
        <Input :id="id" v-model="name" required :max-length="20" :aria-invalid="invalid"
          :aria-describedby="id + '-hint'" @blur="touched = true" @change="done = false" />
        <span :id="id + '-hint'">
          <span v-if="invalid" role="alert">{{ error }}</span>
          <span v-else class="hint">2–20 个字符，自动去掉首尾空格。</span>
        </span>
      </div>
      <div class="actions">
        <span role="status">
          <template v-if="done"><Check aria-hidden="true" :size="16" /> 已保存</template>
        </span>
        <Button variant="secondary" :disabled="!dirty" @click="undo">撤销</Button>
        <Button type="submit" :disabled="!dirty">保存名称</Button>
      </div>
    </form>`,
    style: `form { display: grid; gap: 20px }
.heading { display: flex; gap: 12px; align-items: center }
.workspace-icon { box-sizing: content-box; padding: 10px; flex: none; border-radius: var(--yuani-radius-md);
  color: var(--yuani-primary); background: var(--yuani-primary-soft) }
.heading > div { min-width: 0 }
.heading > div > div { color: var(--yuani-muted); font-size: 12px }
strong { font-size: 16px; overflow-wrap: anywhere }
.count, .hint { font-size: 13px; color: var(--yuani-muted) }
.count { font-variant-numeric: tabular-nums }
.hint { font-weight: 400 }
.actions { display: flex; align-items: center; justify-content: end; gap: 8px; flex-wrap: wrap }
[role=status] { color: var(--yuani-success-text); margin-right: auto; font-size: 13px }
[role=status] svg { vertical-align: -3px }`,
  },
  RailBars: {
    components: ['BarChart', 'Button', 'Segmented', 'Statistic'],
    icons: ['TramFront', 'Users'],
    setup: `const hours = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00']
const days = {
  工作日: [
    [135, 563, 370, 312, 265, 405, 601, 334],
    [62, 342, 257, 244, 158, 223, 376, 228],
  ],
  周末: [
    [60, 138, 326, 419, 468, 486, 371, 224],
    [32, 106, 199, 249, 290, 317, 291, 160],
  ],
}
const day = ref<keyof typeof days>('工作日')
const hour = ref(1)
const layout = ref('竖向')
const visible = ref<readonly boolean[]>([true, true])
const series = computed(() => [
  { name: '城中线', values: days[day.value][0], color: '#3268d8' },
  { name: '滨海线', values: days[day.value][1], color: '#11a397' },
])
const totals = computed(() => hours.map((_, i) =>
  series.value.reduce((sum, line, n) => sum + (visible.value[n] ? line.values[i] : 0), 0)))
const peak = computed(() => totals.value.indexOf(Math.max(...totals.value)))
const lineName = computed(() => visible.value.every(Boolean) ? '合计' : visible.value[0] ? '城中线' : '滨海线')`,
    body: `    <div class="row">
      <TramFront :size="19" color="#2060bb" aria-hidden="true" />
      <strong>南广场换乘站</strong>
      <Segmented v-model="day" :options="Object.keys(days)" aria-label="出行日期" />
    </div>
    <div class="row total">
      <Users :size="16" aria-hidden="true" />
      <span>{{ hours[hour] }} · {{ lineName }}</span>
      <Statistic :value="totals[hour]" suffix="人" :duration="400" :value-style="{ fontSize: '21px' }" />
      <Button variant="secondary" class="peak" @click="hour = peak">峰值 {{ hours[peak] }}</Button>
    </div>
    <BarChart aria-label="两条线路进站人数" :labels="hours" :series="series"
      :selected="hour" unit=" 人" :gap="0.28" :max-bar-width="24"
      :horizontal="layout === '横向'" :show-values="layout === '横向'"
      @select="hour = $event" @visibility-change="visible = $event" />
    <div class="row caption">
      <span>进站人数和峰值随图例筛选同步更新。</span>
      <Segmented v-model="layout" aria-label="柱图方向" :options="['竖向', '横向']" />
    </div>`,
    style: `.example { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px }
strong { margin-right: auto }
.total { background: var(--yuani-canvas); padding: 12px 16px; border-radius: 12px }
.row > span { color: var(--yuani-muted); font-size: 13px }
.peak { margin-left: auto }
.caption { justify-content: space-between }`,
  },
  QuietHours: {
    components: ['Badge', 'Switch'],
    icons: ['Bell', 'Mail', 'MessageSquare', 'Moon'],
    attributes: 'role="group" aria-label="消息通知"',
    setup: `const id = useId()
const quiet = ref(false)
const chat = ref(true)
const email = ref(false)
const enabled = computed(() => Number(chat.value) + Number(email.value))`,
    body: `    <div class="heading">
      <component :is="quiet ? Moon : Bell" :size="20" aria-hidden="true" color="var(--yuani-primary)" />
      <strong>消息通知</strong>
      <Badge role="status" :tone="quiet ? 'primary' : enabled ? 'success' : 'neutral'">
        {{ quiet ? '已暂停' : enabled ? enabled + ' 个渠道开启' : '未开启提醒' }}
      </Badge>
    </div>
    <label>
      免打扰
      <Switch v-model="quiet" :aria-describedby="id" />
    </label>
    <small :id="id">
      {{ quiet ? '所有提醒已暂停，关闭免打扰即可恢复原设置。' : '开启后暂停所有提醒，保留下方渠道偏好。' }}
    </small>
    <label>
      <MessageSquare :size="16" aria-hidden="true" />
      消息提醒
      <Switch v-model="chat" :disabled="quiet" />
    </label>
    <label>
      <Mail :size="16" aria-hidden="true" />
      邮件提醒
      <Switch v-model="email" :disabled="quiet" />
    </label>`,
    style: `label, .heading { display: flex; align-items: center; gap: 10px }
.heading { margin-bottom: 12px; flex-wrap: wrap }
strong { font-size: 16px }
label { min-height: 50px; cursor: pointer }
label + label { border-top: 1px solid var(--yuani-border) }
label:has(:disabled) { color: var(--yuani-muted); cursor: not-allowed }
label svg { color: var(--yuani-muted) }
label input, .yuani-badge { margin-left: auto }
small { display: block; font-size: var(--yuani-text-sm); color: var(--yuani-muted);
  line-height: 1.7; margin: 4px 0 16px }
@media (prefers-reduced-motion: no-preference) {
  .heading svg { animation: quiet-icon var(--yuani-duration-slow) var(--yuani-ease-out) }
  label { transition: color var(--yuani-duration-base) }
  @keyframes quiet-icon { from { opacity: .2; rotate: -22deg; scale: .7 } }
}`,
  },
  ProjectForm: {
    components: ['Badge', 'Button', 'Checkbox', 'Input', 'Select'],
    icons: ['Globe2', 'UserRoundCheck', 'UsersRound'],
    setup: `const nameId = useId()
const accessId = useId()
const scopes = { 团队成员: UsersRound, 仅受邀成员: UserRoundCheck, 所有人: Globe2 }
const saved = ref({ name: '产品体验优化', access: '团队成员', digest: true })
const draft = ref({ ...saved.value })
const dirty = computed(() =>
  draft.value.name !== saved.value.name ||
  draft.value.access !== saved.value.access ||
  draft.value.digest !== saved.value.digest)
const invalid = computed(() => !draft.value.name.trim())

function scopeIcon(value: string) {
  return h(scopes[value as keyof typeof scopes], { size: 16, 'aria-hidden': true })
}

function save() {
  if (!invalid.value) saved.value = { ...draft.value }
}`,
    body: `    <form novalidate @submit.prevent="save">
      <div class="heading">
        <strong>项目设置</strong>
        <Badge role="status" :tone="dirty ? 'warning' : 'success'">{{ dirty ? '未保存' : '已保存' }}</Badge>
      </div>
      <div class="yuani-field">
        <div class="yuani-field-heading">
          <label :for="nameId">项目名称</label>
          <span role="alert" :id="nameId + '-error'">{{ invalid ? '请输入项目名称' : '' }}</span>
        </div>
        <Input :id="nameId" v-model="draft.name" required :aria-invalid="invalid"
          :aria-describedby="invalid ? nameId + '-error' : undefined" />
      </div>
      <div class="yuani-field">
        <label :for="accessId">可见范围</label>
        <Select :id="accessId" v-model="draft.access" aria-label="可见范围" :option-icon="scopeIcon">
          <option v-for="scope in Object.keys(scopes)" :key="scope">{{ scope }}</option>
        </Select>
      </div>
      <label class="digest">
        <Checkbox v-model="draft.digest" />
        接收每周项目摘要
      </label>
      <div class="actions">
        <Button variant="secondary" :disabled="!dirty" @click="draft = { ...saved }">撤销</Button>
        <Button type="submit" :disabled="invalid">保存设置</Button>
      </div>
    </form>`,
    style: `form { display: grid; gap: var(--yuani-space-5) }
.heading { display: flex; justify-content: space-between; align-items: center }
strong { font-size: var(--yuani-text-lg) }
.digest, .actions { display: flex; gap: var(--yuani-space-2); align-items: center }
.actions { justify-content: end; flex-wrap: wrap }`,
  },
}

export function vueBasic(file: string) {
  if (!Object.hasOwn(examples, file)) return
  const { components, icons, setup, body, style, attributes } = examples[file]
  const helpers = ['ref', 'computed', 'useId', 'useTemplateRef', 'onBeforeUnmount', 'h'].filter((key) =>
    new RegExp('\\b' + key + '[<(]').test(setup),
  )
  return `<script setup lang="ts">
import { ${helpers.join(', ')} } from 'vue'
import { ${icons.join(', ')} } from 'lucide-vue-next'
${componentImports(components.join(', '), 'yuani-vue')}

${setup}
</script>

<template>
  <section class="yuani-card example"${attributes ? ' ' + attributes : ''}>
${body}
  </section>
</template>

<style scoped>
.example { width: 100% }
${style}
</style>
`
}
