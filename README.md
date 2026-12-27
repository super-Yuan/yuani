<div align="center">

<img src="./public/yuani.svg" width="68" height="68" alt="yuani" />

# yuani

**给 React 和 Vue 的普通 UI 与 AI 交互组件库**

[![GitHub Stars](https://img.shields.io/github/stars/super-Yuan/yuani?style=flat&color=285dea)](https://github.com/super-Yuan/yuani/stargazers)
[![CI](https://github.com/super-Yuan/yuani/actions/workflows/verify.yml/badge.svg)](https://github.com/super-Yuan/yuani/actions/workflows/verify.yml)
![React 19](https://img.shields.io/badge/React-19-087ea4)
![Vue 3.5](https://img.shields.io/badge/Vue-3.5-158765)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6)

[构建组件库](#构建组件库) · [安装](#安装) · [React](#react) · [Vue](#vue) · [AI 交互](#ai-交互) · [开发与验证](#开发与验证)

</div>

<!-- yuani:website -->
<!-- /yuani:website -->

从一个输入框开始，也可以组合一套带上下文选择、流式回答、来源引用和人工确认的 AI 面板。两套 SDK 共享组件名、设计变量、用例目录与布局约定。Vue 包使用 Vue 3 运行时，应用端无需安装 React。

| 分类 | 主组件 | 用例 | 可以用来做什么 |
| --- | ---: | ---: | --- |
| 普通 UI | 131 | 610 | 表单校验、表格编辑、嵌套筛选、数据清洗、可视化、编辑器与动效 |
| AI UI | 66 | 212 | 消息流、工具调用、协作审阅、智能体进度、评测、工作空间布局与交互调试 |
| 合计 | **197** | **822** | 每个用例均提供 React TSX 和 Vue 单文件组件版本 |

统计按主组件去重。同一个组件的不同模式放在同一文档入口，例如标签输入属于 `Input`。数据仅为本地示例。本仓库只包含 UI 组件、示例和构建工具，业务组件、行业模板、在线组装工作台、模型代理、账户与运营后台均不在发布范围内。

## 构建组件库

准备 Node.js 24 和 npm。在终端中执行

```sh
git clone https://github.com/super-Yuan/yuani.git
cd yuani
npm ci
npm run build
```

构建后打开所需用例的源码，将它复制到已安装组件包的项目中。React 用例位于 `dist/sdk/examples/`，Vue 用例位于 `dist/vue-examples/`。

| 交互 | 组件 | 用例文件名（不含扩展名） |
| --- | --- | --- |
| 输入标签，回车新增、退格删除 | Input | TravelTags |
| 用柱状图查看车站客流 | BarChart | RailBars |
| 用 @ 引用资料、添加附件 | Sender | RichComposer |
| 观察 AI 光标选择组件 | AgentCursor | CursorSelection |
| 执行联动测试并核对目标 | ScenarioRunner | ScenarioFilter |

## 安装

把目标文件从 `dist/downloads/` 复制到你的应用根目录，再按下表操作。

| 使用场景 | 文件 | 在应用目录中执行 |
| --- | --- | --- |
| React 19，已安装 react 与 react-dom | `yuani.tgz` | `npm install ./yuani.tgz` |
| Vue 3.5 | `yuani-vue.tgz` | `npm install ./yuani-vue.tgz` |
| 纯 HTML 和 CSS | `yuani-base.css` | 用 `<link>` 引入 |

这里使用源码构建出的本地包。仓库根目录是开发工程，安装包不附带示例站。单组件入口会引入所需样式，适合 Vite 等支持 CSS 导入的打包器。如果从 `yuani/ui` 或 `yuani-vue/ui` 集中导入，请同时导入对应的 `ui.css`。

### React

将以下内容放入 `App.tsx`。切换分段选项会同步更新可见条目。

```tsx
import { useState } from 'react'
import { ConfigProvider } from 'yuani/ui/ConfigProvider'
import { Segmented } from 'yuani/ui/Segmented'

const tasks = [
  { name: '核对引用', status: '待处理' },
  { name: '补充摘要', status: '已完成' },
]

export default function App() {
  const [status, setStatus] = useState('全部')
  const visible = tasks.filter(t => status === '全部' || t.status === status)
  return (
    <ConfigProvider primary="#285dea" density="standard">
      <Segmented aria-label="任务状态" options={['全部', '待处理', '已完成']}
        value={status} onChange={setStatus} />
      <ul>{visible.map(t => <li key={t.name}>{t.name}</li>)}</ul>
    </ConfigProvider>
  )
}
```

### Vue

在 `App.vue` 中用 `ref` 保存选中项，监听 `change` 更新筛选条件。

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { ConfigProvider } from 'yuani-vue/ui/ConfigProvider'
import { Segmented } from 'yuani-vue/ui/Segmented'

const status = ref('全部')
const tasks = [
  { name: '核对引用', status: '待处理' },
  { name: '补充摘要', status: '已完成' },
]
const visible = computed(() =>
  tasks.filter(t => status.value === '全部' || t.status === status.value)
)
</script>

<template>
  <ConfigProvider primary="#285dea" density="standard">
    <Segmented aria-label="任务状态" :options="['全部', '待处理', '已完成']"
      :value="status" @change="status = $event" />
    <ul><li v-for="task in visible" :key="task.name">{{ task.name }}</li></ul>
  </ConfigProvider>
</template>
```

### 纯 CSS

```html
<link rel="stylesheet" href="./yuani-base.css">
<label>标题 <input class="yuani-input" placeholder="输入标题"></label>
<button type="button" class="yuani-button yuani-button--primary">保存</button>
```

基础样式包含设计变量与常用控件外观，事件处理、数据绑定和校验由页面提供。

## AI 交互

### 从发送框开始

`Sender` 负责收集消息与附件，发送、停止、重试和实际的模型调用由应用接管。下面的示例可直接在 React 项目运行，提交后显示本地回执。

```tsx
import { useState } from 'react'
import { Sender } from 'yuani/ui/Sender'

export function Composer() {
  const [receipt, setReceipt] = useState('')
  return (
    <>
      <Sender aria-label="输入问题" placeholder="输入问题或粘贴截图"
        attachments clearOnSend
        onSend={(text, files) => setReceipt(text + ' · 附件 ' + files.length + ' 个')} />
      <output aria-live="polite">{receipt}</output>
    </>
  )
}
```

Vue 使用 `import { Sender } from 'yuani-vue/ui/Sender'` 和 `@send="handleSend"`。完整示例见 `RichComposer.vue`。接入自己的服务时，浏览器仅请求业务 API，模型密钥保存在服务端。工具授权、文件上传和数据写入需要服务端再次校验。

| 目标 | 可组合的组件 |
| --- | --- |
| 对话、引用与反馈 | `Sender`、`MessageList`、`Bubble`、`StreamText`、`Sources`、`MessageActions` |
| 展示执行过程 | `Think`、`ToolCall`、`AgentSteps`、`AgentTrace`、`TokenUsage` |
| 人工协作 | `AgentCursor`、`ChangeSet`、`TextDiff`、`HumanHandoff` |
| 评测和验收 | `EvalSet`、`BlindVote`、`EvalRubric`、`RegressionCompare`、`QualityGate` |
| 布局与调试 | `AiWorkspace`、`ChatLayout`、`AiCanvas`、`ActionChain`、`BreakpointDebugger`、`ScenarioRunner` |

### 用结构化方案组合已注册的界面

`yuani/ai` 与 `yuani-vue/ai` 提供同一套目录、检索和方案校验。以下代码只使用本地数据。

```ts
import { parseUiPlan, getUiContext, applyUiChange } from 'yuani/ai'

const plan = parseUiPlan({
  version: 1,
  layout: 'auto',
  items: ['Input/TravelTags', 'BarChart/RailBars'],
})
const next = applyUiChange(plan, { type: 'move', path: 'BarChart/RailBars', to: 0 })
const context = getUiContext(next)
console.log(context.components.map(item => item.id))
```

- `layout` 支持 `auto` 自适应分栏和 `stack` 纵向排列。每份方案可包含 1 到 6 个不重复的用例路径。
- 构建后可读取 `dist/downloads/yuani.catalog.json` 与 `yuani.plan.schema.json`，把允许选择的组件和结构告诉模型。
- 应用在本地构造 `registry`，为每条允许的路径配置 `{ title, component }`。将校验后的方案和这个映射交给 `UiComposition`，并引入对应框架的 `compose.css`。
- 遇到无效路径要处理校验异常。不要执行由模型生成的脚本，也不要用模型返回的路径动态导入模块。

编辑与调试示例使用小型内存预览区，展示筛选、选择、条件、断点和状态变化。示例里的 `planPage` 使用固定样本，接入真实应用时请提供自己的数据和事件处理函数。

## 主题、语言与无障碍

在应用根节点放置 `ConfigProvider`。可以局部嵌套，也可以在对话框、工具面板或预览区域单独配置。

| 配置 | 常用值 | 用途 |
| --- | --- | --- |
| `scheme` | `light`、`dark`、`system` | 浅色、深色或跟随系统 |
| `primary` | `#285dea` | 品牌色 |
| `density` | `compact`、`standard`、`relaxed` | 控件密度 |
| `contrast` | `normal`、`high` | 提升文字和边框对比度 |
| `motion` | `normal`、`reduced` | 减少非必要动效 |
| `locale` | 从 `yuani/locale` 或 `yuani-vue/locale` 导入的 `zhCN`、`enUS` | 内置界面语言，保留用户原始数据 |

进一步阅读 [主题与对比度](docs/themes.md)、[键盘与读屏支持](docs/accessibility.md)、[组件异常隔离](docs/isolation.md)。

## 开发与验证

| 命令 | 说明 |
| --- | --- |
| `npm ci` | 按锁文件安装依赖 |
| `npm run build` | 编译类型和组件，生成 React、Vue 安装包、样式和目录 |
| `npm run docs:links` | 维护者按 `website.json` 更新官网与示例直达链接。地址留空时不显示链接 |
| `npm test` | 构建后运行目录、导出、SSR 和国际化检查 |

| 目录 | 内容 |
| --- | --- |
| `src/lib/` | 组件、样式、交互逻辑与类型 |
| `src/vue/` | Vue 专用实现与运行时辅助函数 |
| `src/studio/` | 公共组件说明和 TSX 用例 |
| `scripts/` | 生成 Vue 模块与用例、整理样式、打包和测试 |
| `dist/sdk/examples/`、`dist/vue-examples/` | 构建生成的 TSX 和 Vue 用例，可复制到已安装依赖的项目 |

维护组件时修改 `src/` 中的公共源码。Vue 构建会从共享源码生成 Vue 组件，优先使用已有 Vue 专用实现。生成后检查两个框架的行为，避免直接改写 `dist/` 和 `output/`。修改 SDK 后重新构建，并在使用它的应用中重新安装本地包。

### 反馈与许可

在 [Issues](https://github.com/super-Yuan/yuani/issues) 提交问题时，请提供组件名、框架版本、浏览器、最小复现步骤与预期表现，使用脱敏样本。第三方依赖声明见安装包中的 `THIRD_PARTY_NOTICES.txt`。本仓库暂未指定项目开源许可证。
