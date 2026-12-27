# yuani 无障碍接入

React 和 Vue 3 使用同一套键盘约定。示例使用单组件入口，自带所需样式。请为页面设置正确的 `lang`、主标题和 `main`，给每个输入控件提供可见标签，给纯图标按钮提供操作名称。使用可见文字的按钮与链接应保留完整的文字名称。

## 让选项和错误一起被读出

下面演示提交后校验失败的状态。验证通过后，移除错误文本以及对应的 `aria-invalid`、`aria-describedby` 属性。重复使用时为每组分配唯一 ID。Radio 和 Checkbox 在 `mode="group"` 下会将组级错误传给各个可聚焦的选项，同时保留选项自身的说明。

### React

```tsx
import { Radio } from 'yuani-react/ui/Radio'
import { ConfigProvider } from 'yuani-react/ui/ConfigProvider'

export function TeamField() {
  return (
    <ConfigProvider locale="zh-CN" contrast="high" motion="reduced">
      <p id="team-title">处理部门</p>
      <Radio mode="group" name="team" aria-labelledby="team-title"
        aria-invalid={true} aria-describedby="team-error"
        options={[{ value: 'design', label: '设计部', description: '负责视觉审核' }, '研发部']} />
      <p id="team-error" role="alert">请选择一个处理部门</p>
    </ConfigProvider>
  )
}
```

### Vue 3

```vue
<script setup>
import { Radio } from 'yuani-vue/ui/Radio'
import { ConfigProvider } from 'yuani-vue/ui/ConfigProvider'
const teams = [{ value: 'design', label: '设计部', description: '负责视觉审核' }, '研发部']
</script>

<template>
  <ConfigProvider locale="zh-CN" contrast="high" motion="reduced">
    <p id="team-title">处理部门</p>
    <Radio mode="group" name="team" aria-labelledby="team-title"
      aria-invalid="true" aria-describedby="team-error" :options="teams" />
    <p id="team-error" role="alert">请选择一个处理部门</p>
  </ConfigProvider>
</template>
```

## 键盘操作

| 场景 | 操作与反馈 |
| --- | --- |
| 文档导航 | 聚焦“跳到主要内容”后按 Enter 跳过站点导航。在用例列表按 Home 或 End 直达首项或末项。 |
| Dialog、Drawer | 打开后焦点进入面板，Tab 和 Shift + Tab 在面板内循环。Esc 先收起内部选择菜单，再按一次关闭弹层。关闭后焦点回到仍在页面的触发控件。 |
| Select | Enter 展开，方向键移动，跳过禁用项。Esc 收起并保留焦点。 |
| Tabs | 方向键沿标签排列方向移动，Home、End 移动到两端。启用关闭功能后，Delete 关闭当前可关闭的标签。建议提供新增按钮作为最后一个标签关闭后的焦点目标。 |
| Collapse | 上下方向键在可用标题间移动，Enter 或空格切换展开状态。 |
| Tree | 在已展开的可见层级中输入名称前缀定位，连续按同一字母循环匹配，间隔超过 650 毫秒重新开始。按空格选择。虚拟列表会先滚动到目标再聚焦。 |

## 设计与验收

- `ConfigProvider` 的 `motion="reduced"` 可主动降低区域内的动效。自定义动效应同时响应系统的 `prefers-reduced-motion`。不要依赖动画结束事件才能完成关键操作。
- `contrast="high"` 增强区域内的文本和边界对比度。自定义样式仍需在系统强制颜色模式下检查焦点、选中状态和错误提示，给颜色变化配上文字或形状提示。
- 业务操作移除了弹层触发按钮时，将焦点移至后续可操作的记录或标题。不要用正数 `tabindex` 重排阅读顺序。

在仓库内完成站点和双端 SDK 构建后运行 `node scripts/accessibility-public.mjs`。使用 `--sdk-only` 检查编译后的单组件入口，使用 `--site-only` 检查文档站。默认从本地构建启动临时服务，`YUANI_TEST_URL` 可指定现有站点。测试对 React、Vue 以及 1440、768、390 像素视口执行键盘操作、可访问名称与 ARIA 状态断言，并用 axe-core 扫描示例页面。

自动检查覆盖代表性控件、按钮文档、故障恢复演示、深色高对比度、中英文首页和模板库。发布前仍需用 NVDA、VoiceOver 等屏幕阅读器复核实际业务流程，特别是异步更新、读出顺序、校验通知和关闭弹层后的焦点，并检查放大显示及触摸操作。
