# ComponentBoundary 区域异常隔离

在一张卡片、一个面板或一个用户扩展外放置边界。子组件渲染失败时，当前区域显示可键盘操作的重试按钮，其他区域仍能操作。默认提示不显示异常原文、堆栈、字段值或实例标识。文案沿用最近的 ConfigProvider，支持中文、英文与自定义词条。

## React

```tsx
import { useState } from 'react'
import { ComponentBoundary } from 'yuani-react/ui/ComponentBoundary'

function WeeklyReport({ failed }: { failed: boolean }) {
  if (failed) throw new Error('Report unavailable')
  return <strong>本周完成 24 项</strong>
}

export function Review() {
  const [failed, setFailed] = useState(false)
  return (
    <section>
      <label>评审备注 <input /></label>
      <button type="button" onClick={() => setFailed(true)}>模拟异常</button>
      <ComponentBoundary name="weekly" onReset={() => setFailed(false)}>
        <WeeklyReport failed={failed} />
      </ComponentBoundary>
    </section>
  )
}
```

## Vue 3

```vue
<script setup lang="ts">
import { defineComponent, h, ref } from 'vue'
import { ComponentBoundary } from 'yuani-vue/ui/ComponentBoundary'

const failed = ref(false)
const WeeklyReport = defineComponent({
  setup() {
    return () => {
      if (failed.value) throw new Error('Report unavailable')
      return h('strong', '本周完成 24 项')
    }
  },
})
</script>

<template>
  <section>
    <label>评审备注 <input /></label>
    <button type="button" @click="failed = true">模拟异常</button>
    <ComponentBoundary name="weekly" @reset="failed = false">
      <WeeklyReport />
    </ComponentBoundary>
  </section>
</template>
```

在上面的例子里输入备注，点击“模拟异常”，再用 Tab 选中“重试”并按 Enter。恢复周报后，备注仍在。失败的子树会重新挂载，需在失败后保留的数据应放在边界外或受控状态中。

## 属性和事件

| 属性 | 类型 | 行为 |
| --- | --- | --- |
| `name` | `string` | 实例标识，默认空字符串。建议使用固定标识，避免包含记录原文 |
| `resetKey` | `string \| number` | 在失败状态下变化时重试。健康组件保留本地状态 |
| `onError` | `(error: unknown, info: ComponentErrorInfo) => void` | 发生异常时收到错误对象及 `{ name, phase: 'component' }`。Vue 可用 `@error` |
| `onReset` | `() => void` | 点击重试或失败后改变 resetKey 时触发。Vue 可用 `@reset` |
| `fallback` | `(info: ComponentFailure) => ReactNode` 或返回 `VNodeChild` | 自定义降级内容，接收 `{ error, name, retry }`。Vue 也支持 `#fallback="{ retry }"`，优先使用具名插槽 |

自定义降级内容应包含简明的 `role="alert"` 提示和可操作的恢复入口。错误对象可能含有业务数据，请只上报脱敏的实例标识与错误分类。

```tsx
<ComponentBoundary
  name="orders"
  resetKey={datasetVersion}
  onError={(_error, info) => reportIncident(info.name)}
  fallback={({ retry }) => (
    <div>
      <span role="alert">订单摘要当前不可用。</span>
      <button type="button" onClick={retry}>重新加载摘要</button>
    </div>
  )}
>
  <OrderSummary />
</ComponentBoundary>
```

## AI 组装和下载项目

UiComposition 通过 `onComponentError` 和 `componentFallback` 传入相同的错误报告与降级函数。默认使用内置恢复提示。下载的 React 和 Vue 项目均使用同一套 SDK 约定，无需连接在线工作台。

| 宿主 | 局部边界 | 上报标识 |
| --- | --- | --- |
| UiComposition | 已注册的独立用例 | 规范化用例路径 |

不合法的页面方案和未注册的路径仍沿用原本的整页验证与拒绝策略。UiComposition 的 `fallback` 用于无效方案，`componentFallback` 用于单个有效用例渲染失败。组件库文档的演示区与基础用法区也能独立恢复。

## 使用边界

- 跨框架的保证范围是客户端子树渲染异常。网络请求、用户事件、定时器和异步任务应由业务代码自行处理失败、取消和重试。服务端渲染需要在服务器入口另行捕获错误。
- 边界无法拦截自身或父级构造子节点之前发生的异常。将可能出错的逻辑放进独立子组件。渲染函数不能提交审批、发起付款或执行其他写操作。
- 每次手动恢复只重建失败子树。业务请求应先恢复依赖，再修改 `resetKey`。稳定的键值可以避免反复触发失败。

## 验证

完成 SDK 构建后执行以下命令。浏览器脚本在 1440、768、390 像素宽度下分别测试 React 与 Vue，注入同步渲染异常和监控回调故障，验证局部恢复、切换语言与草稿保留。

```sh
npx tsc --strict --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --jsx react-jsx scripts/isolation-consumer.ts
node scripts/isolation-browser.mjs
```

