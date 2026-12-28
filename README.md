<div align="center">

<img src="https://raw.githubusercontent.com/super-Yuan/yuani/main/public/yuani.svg" width="68" height="68" alt="yuani" />

# yuani

**给 React 和 Vue 的普通 UI 与 AI 交互组件库**

[![GitHub Stars](https://img.shields.io/github/stars/super-Yuan/yuani?style=flat&color=285dea)](https://github.com/super-Yuan/yuani/stargazers)
[![CI](https://github.com/super-Yuan/yuani/actions/workflows/verify.yml/badge.svg)](https://github.com/super-Yuan/yuani/actions/workflows/verify.yml)
[![MIT License](https://img.shields.io/badge/License-MIT-158765)](https://github.com/super-Yuan/yuani/blob/main/LICENSE)
![React 19](https://img.shields.io/badge/React-19-087ea4)
![Vue 3.5](https://img.shields.io/badge/Vue-3.5-158765)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6)

[启动欢迎页](#启动欢迎页) · [构建组件库](#构建组件库) · [安装](#安装) · [React](#react) · [Vue](#vue) · [AI 交互](#ai-交互) · [开发与验证](#开发与验证) · [许可范围](#许可范围)

</div>

<!-- yuani:website -->
[官网](https://ui.disshi.com/) · [快速开始](https://ui.disshi.com/#docs/quick-start) · [组件文档](https://ui.disshi.com/#docs)
<!-- /yuani:website -->

yuani 提供 **197 个主组件**。React 和 Vue 两套 SDK 共享组件名、设计变量和布局约定。Vue 包使用 Vue 3 运行时，应用端无需安装 React。

在已有应用的根目录中，按包管理器和框架选择一条命令。React 项目需要先安装 React 19 和 react-dom。

<!-- yuani:registry -->
| 包管理器 | React 19 · [yuani-react](https://www.npmjs.com/package/yuani-react) | Vue 3.5 · [yuani-vue](https://www.npmjs.com/package/yuani-vue) |
| --- | --- | --- |
| npm | `npm install yuani-react` | `npm install yuani-vue` |
| pnpm | `pnpm add yuani-react` | `pnpm add yuani-vue` |
| yarn | `yarn add yuani-react` | `yarn add yuani-vue` |
| bun | `bun add yuani-react` | `bun add yuani-vue` |
<!-- /yuani:registry -->

也可以从 [GitHub Releases](https://github.com/super-Yuan/yuani/releases) 下载 [React 安装包](https://github.com/super-Yuan/yuani/releases/latest/download/yuani.tgz)、[Vue 安装包](https://github.com/super-Yuan/yuani/releases/latest/download/yuani-vue.tgz) 或 [独立 CSS](https://github.com/super-Yuan/yuani/releases/latest/download/yuani-base.css)。

| 分类 | 主组件 | 可以用来做什么 |
| --- | ---: | --- |
| 普通 UI | 131 | 表单校验、表格编辑、嵌套筛选、数据清洗、可视化、编辑器与动效 |
| AI UI | 66 | 消息流、工具调用、协作审阅、智能体进度、评测、工作空间布局与交互调试 |

同一主组件的不同模式只计一次，例如标签输入属于 `Input`。源码仓库附带一个本地欢迎页，不包含完整用例库。React 和 Vue 安装包均不包含欢迎页或示例工程。

## 1.15.0

React 和 Vue 同步扩展 8 个 AI 主组件，另修复 KnowledgeSearch 对服务端语义检索结果的二次过滤。

| 主组件 | 新增能力 |
| --- | --- |
| Sender | 异步发送、失败保稿、同名引用 ID、附件进度、可选标签页草稿 |
| Conversations | 重命名、分组、批量移动与归档、删除确认、远程分页 |
| Bubble | 多模态版本、版本内嵌组件、编辑重发、局部改写 |
| MessageList | 分支导航、跨版本搜索、阅读位置和未读数 |
| MessageActions | 编辑、复制片段、分享、收藏、扩展菜单 |
| Sources | 稳定编号、重复摘录切换、精确定位 |
| StreamText | 增量 Markdown、停止、按文本偏移量续接 |
| ToolCall | 参数校验、异步授权、风险确认、防重复、超时和失败重试 |

**接入说明**

- Sender 等待发送回调完成后再清空。返回 false 或抛出异常会保留输入。传入 draftKey 才在当前标签页保存非受控草稿和引用，附件不持久化。不同会话和账号请使用不同的键。
- 在 onResume 中用 offset 和 signal 接入自己的续传协议。offset 是已接收文本的 UTF-16 长度。若接口使用事件 ID 或字节游标，需在应用层转换。
- 将 ToolCall 回调提供的 AbortSignal 传给请求。超时后先查询真实操作状态，再决定是否重试。权限校验和防止重复写入由服务端负责。
- KnowledgeSearch 的 remote 模式保留服务端排序和同义词命中。提供 total 和 onPageChange 后，items 只需传当前页。

## 1.14.0

| 主组件 | 新增能力 |
| --- | --- |
| Tree | 搜索定位、自定义节点内容、异步加载失败重试 |
| Select 级联模式 | 按路径搜索、选择中间层级、逐级加载与重试 |
| Upload | 异步预检、并发队列、预览和取消 |
| Slider | 刻度避让、数值气泡、最小区间和结束提交 |
| Rating | 四分之一分、自定义图标与配色、预览事件 |
| TimePicker | 小时步长、禁用时段、快捷选择与显示格式 |
| Tabs | 切换前校验、手动激活、按需挂载与隐藏时销毁 |
| Table | 固定列、按条件展开与单行展开、外部筛选与排序联动 |

## 1.13.1

- 修复 Vue 渲染函数及组件实例提取属性时的联合类型推断，保留 Input、Select、DatePicker 和 Dialog 各模式的专用属性。React 与 Vue 同步发布。

## 1.13.0 更新

| 组件 | 新增能力 |
| --- | --- |
| Input、Select | 字母数字掩码、格式化与原值解析、前后缀，支持创建选项和远程搜索重试 |
| DatePicker、Tooltip | 动态快捷日期、事件标记和自定义日期单元格，受控提示、延迟关闭与指针跟随 |
| Breadcrumb、Carousel | 同级菜单与自定义折叠、纵向轮播与自定义指示器 |
| Drawer、Dialog | 嵌套抽屉、尺寸调整、键盘和触屏操作、异步关闭 |

## 1.12.0 更新

| 组件 | 新增能力 |
| --- | --- |
| Switch、Checkbox、Radio | 开关异步校验和业务值映射，复选框半选，单选与多选的尺寸、只读和表单校验 |
| Button、Segmented | 按钮形状、图标位置与加载文字，分段控制器纵向布局和纯图标选项 |
| Card、Collapse | 结构化卡片与加载骨架，折叠内容按需挂载或关闭时销毁 |
| Pagination、Steps | 页容量和快速跳转，步骤切换前校验、进度与键盘导航 |

保留原有组件名与按需导入路径。React 和 Vue 用户可以直接升级对应的包。

## 启动欢迎页

准备 Node.js 24 和 npm。首次下载源码后，在终端执行以下命令。

```sh
git clone --depth 1 https://github.com/super-Yuan/yuani.git
cd yuani
npm ci
npm run dev
```

打开终端输出的 `127.0.0.1` 地址。如果默认端口已占用，Vite 会自动选择空闲端口，以终端显示的地址为准。欢迎页直接加载组件源码，无需先构建。再次启动时只需在仓库根目录运行 `npm run dev`。

- 在顶栏切换 React 19 和 Vue 3.5，页面会切换控件实现、下载链接、安装命令和导入代码。
- 用 `Segmented` 调整标志的图层间距，用 `Switch` 暂停或恢复动效。切换框架时保留选择。系统开启减弱动态效果时，默认关闭动效。
- 点击「快速上手」，选择 npm、pnpm、yarn 或 bun，再点命令或代码右侧的复制按钮。欢迎页会记住包管理器，切换框架时同步更新安装命令。运行欢迎页无需另装组件包。

## 构建组件库

在已执行 `npm ci` 的源码目录中运行

```sh
npm run build
```

## 安装

为 AI 编程助手提供项目上下文时，可以使用 [llms.txt](https://github.com/super-Yuan/yuani/blob/main/llms.txt)。

用包管理器安装后，可直接查看 [React](#react) 或 [Vue](#vue) 的按需引入方式。React 项目需要支持 JSX 或 TSX，Vue 项目需要支持 `.vue` 单文件组件。以下示例可直接替换对应 Vite 项目的 `App.tsx` 或 `App.vue`。

React 安装包沿用文件名 `yuani.tgz`，从 1.11.1 起导入路径使用 `yuani-react`。从 1.11.0 升级时，请把代码中的 `yuani/*` 导入改为 `yuani-react/*`。Vue 导入路径保持不变。

如果选择本地安装，将欢迎页下载的压缩包放到应用的 `package.json` 同级目录，执行下表中对应的命令。欢迎页下载的是 GitHub 最新发布版。要使用 `main` 里尚未发布的改动，请先[构建组件库](#构建组件库)，使用 `dist/downloads/` 下的文件。

<!-- yuani:archive -->
| 包管理器 | React 19 · `yuani.tgz` | Vue 3.5 · `yuani-vue.tgz` |
| --- | --- | --- |
| npm | `npm install ./yuani.tgz` | `npm install ./yuani-vue.tgz` |
| pnpm | `pnpm add ./yuani.tgz` | `pnpm add ./yuani-vue.tgz` |
| yarn | `yarn add yuani-react@file:./yuani.tgz` | `yarn add yuani-vue@file:./yuani-vue.tgz` |
| bun | `bun add ./yuani.tgz` | `bun add ./yuani-vue.tgz` |
<!-- /yuani:archive -->

本地安装也可能需要联网下载依赖。纯 HTML 项目可直接用 [独立 CSS](#纯-css)。

单组件入口会引入所需样式，适合 Vite 等支持 CSS 导入的打包器。如果从 `yuani-react/ui` 或 `yuani-vue/ui` 集中导入，请同时导入 `yuani-react/ui.css` 或 `yuani-vue/ui.css`。

### React

在 React 中用 `value` 和 `onChange` 控制选中项。

```tsx
import { useState } from 'react'
import { Segmented } from 'yuani-react/ui/Segmented'

export default function App() {
  const [status, setStatus] = useState('全部')
  return (
    <Segmented aria-label="任务状态" options={['全部', '待处理', '已完成']}
      value={status} onChange={setStatus} />
  )
}
```

### Vue

在 Vue 中用 `ref` 保存选中项，监听 `change` 更新状态。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Segmented } from 'yuani-vue/ui/Segmented'

const status = ref('全部')
</script>

<template>
  <Segmented aria-label="任务状态" :options="['全部', '待处理', '已完成']"
    :value="status" @change="status = $event" />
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

`Sender` 负责收集消息。启用 `attachments` 后，发送回调同时接收消息文本和附件列表。用 `busy` 标记请求进行中，并在停止回调中取消请求。

| 框架 | 导入路径 | 发送 | 停止 |
| --- | --- | --- | --- |
| React | `yuani-react/ui/Sender` | `onSend={handleSend}` | `onStop={handleStop}` |
| Vue | `yuani-vue/ui/Sender` | `@send="handleSend"` | `@stop="handleStop"` |

应用负责发送、重试和模型调用。浏览器仅请求业务 API，模型密钥保存在服务端。工具授权、文件上传和数据写入需要服务端再次校验。

| 目标 | 可组合的组件 |
| --- | --- |
| 对话、引用与反馈 | `Sender`、`MessageList`、`Bubble`、`StreamText`、`Sources`、`MessageActions` |
| 展示执行过程 | `Think`、`ToolCall`、`AgentSteps`、`AgentTrace`、`TokenUsage` |
| 人工协作 | `AgentCursor`、`ChangeSet`、`TextDiff`、`HumanHandoff` |
| 评测和验收 | `EvalSet`、`BlindVote`、`EvalRubric`、`RegressionCompare`、`QualityGate` |
| 布局与调试 | `AiWorkspace`、`ChatLayout`、`AiCanvas`、`ActionChain`、`BreakpointDebugger`、`ScenarioRunner` |

### 用结构化方案组合已注册的界面

`yuani-react/ai` 与 `yuani-vue/ai` 提供组件检索和方案校验。为兼容已有方案，`uiCatalog` 保留轻量路径索引。路径只用于标识方案中的组件配置，具体渲染器、数据和事件处理函数由宿主应用提供。

1. 从 `uiCatalog` 选择允许使用的路径，在应用的 `registry` 中为每条路径注册 `{ title, component }`。只向模型提供已注册的选项。构建后可在 `dist/downloads/` 获取 `yuani.catalog.json` 和 `yuani.plan.schema.json`。
2. 用 `parseUiPlan` 校验返回的 JSON 对象。`version` 为 `1`，`layout` 支持 `auto` 自适应分栏和 `stack` 纵向排列，`items` 按显示顺序列出 1 到 6 条不重复的路径。可用 `applyUiChange` 修改方案，用 `getUiContext` 获取选中组件的上下文。
3. 确认所有路径都已在应用中注册。将 `plan` 和 `registry` 传给 `UiComposition`。React 从 `yuani-react/compose` 导入组件并引入 `yuani-react/compose.css`，Vue 使用 `yuani-vue/compose` 和 `yuani-vue/compose.css`。

请处理校验异常，不要执行模型生成的脚本，也不要按模型返回的路径动态导入模块。

## 主题、语言与无障碍

在应用根节点放置 `ConfigProvider`。可以局部嵌套，也可以在对话框、工具面板或预览区域单独配置。

| 配置 | 常用值 | 用途 |
| --- | --- | --- |
| `scheme` | `light`、`dark`、`system` | 浅色、深色或跟随系统 |
| `primary` | `#285dea` | 品牌色 |
| `density` | `compact`、`standard`、`relaxed` | 控件密度 |
| `contrast` | `normal`、`high` | 提升文字和边框对比度 |
| `motion` | `normal`、`reduced` | 减少非必要动效 |
| `locale` | 从 `yuani-react/locale` 或 `yuani-vue/locale` 导入的 `zhCN`、`enUS` | 内置界面语言，保留用户原始数据 |

进一步阅读 [主题与对比度](docs/themes.md)、[键盘与读屏支持](docs/accessibility.md)、[组件异常隔离](docs/isolation.md)。

## 开发与验证

| 命令 | 说明 |
| --- | --- |
| `npm ci` | 按锁文件安装依赖 |
| `npm run dev` | 本地启动轻量欢迎页，可切换 React 和 Vue |
| `npm run check:welcome` | 单独验证欢迎页构建，结果写入 `output/welcome/` |
| `npm run build` | 编译类型和组件，生成 React、Vue 安装包、样式和目录 |
| `npm run docs:links` | 按 `website.json` 的 `url` 更新 README 官网和组件文档链接。欢迎页读取同一 HTTPS 根地址，留空时隐藏官网入口 |
| `npm test` | 构建后检查目录、导出、安装包按需引入、SSR 和国际化 |

| 目录 | 内容 |
| --- | --- |
| `welcome/` | 本地欢迎页，只加载分段控制器、开关及所需样式 |
| `src/lib/` | 组件、样式、交互逻辑与类型 |
| `src/vue/` | Vue 专用实现与运行时辅助函数 |
| `src/studio/` | 组件说明、属性和兼容路径索引 |
| `scripts/` | 生成 Vue 模块、整理样式、打包和测试 |
| `dist/downloads/` | 构建生成的组件包、基础样式、组件目录和方案校验规则 |

维护组件时修改 `src/` 中的公共源码。Vue 构建会从共享源码生成 Vue 组件，优先使用已有 Vue 专用实现。生成后检查两个框架的行为，避免直接改写 `dist/` 和 `output/`。修改 SDK 后重新构建，并在使用它的应用中重新安装本地包。

### 反馈

在 [Issues](https://github.com/super-Yuan/yuani/issues) 提交问题时，请提供组件名、框架版本、浏览器、最小复现步骤与预期表现，使用脱敏样本。

## 许可范围

[MIT 许可证](https://github.com/super-Yuan/yuani/blob/main/LICENSE) 仅适用于公开组件库中 yuani 自有的**普通 UI 和 AI UI 组件**（含 React、Vue 的随附实现及必要的运行时代码）、**基础 CSS 样式和动效**。React 和 Vue 安装包均附带 `LICENSE`。

官网及其交互用例、品牌图标、业务组件与功能、模板、在线组装工作台、模型代理、运营后台和服务端代码均不在授权范围内。第三方依赖沿用各自的许可证，声明见安装包中的 `THIRD_PARTY_NOTICES.txt`。
