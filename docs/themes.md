# 主题与对比度

打开「组件文档 → 全局配置」，选择晴空蓝、松林绿、紫藤色或琥珀金。预设只修改品牌色与中性色调，不会覆盖字号、密度、圆角、外观、对比度或动效偏好。可以继续自定义主色，在表单、任务和局部主题中检查结果。

「应用全局」会将配置保存在当前浏览器，组件预览、组装画布和新下载的项目共用这套设置。未应用的调整仅影响预览。「恢复默认」后再次应用即可还原。若浏览器禁用存储，配置仅在当前页生效。

## 直接接入

React 从 `yuani-react/ui/ConfigProvider` 引入组件。从 `yuani-react/config` 引入预设和计算函数。

```tsx
import { ConfigProvider } from 'yuani-react/ui/ConfigProvider'
import { Button } from 'yuani-react/ui/Button'
import { themePresets, type YuaniConfig } from 'yuani-react/config'

const settings: YuaniConfig = {
  ...themePresets.forest,
  scheme: 'system',
  contrast: 'high',
}

export function Panel() {
  return (
    <ConfigProvider {...settings}>
      <Button>保存</Button>
      <ConfigProvider neutral="zinc" primary="#6840d6">
        <Button>预览</Button>
      </ConfigProvider>
    </ConfigProvider>
  )
}
```

Vue 3 使用对应的 `yuani-vue` 入口。

```vue
<script setup lang="ts">
import { ConfigProvider } from 'yuani-vue/ui/ConfigProvider'
import { Button } from 'yuani-vue/ui/Button'
import { themePresets, type YuaniConfig } from 'yuani-vue/config'

const settings: YuaniConfig = {
  ...themePresets.forest,
  scheme: 'system',
  contrast: 'high',
}
</script>

<template>
  <ConfigProvider v-bind="settings">
    <Button>保存</Button>
    <ConfigProvider neutral="zinc" primary="#6840d6">
      <Button>预览</Button>
    </ConfigProvider>
  </ConfigProvider>
</template>
```

## 复制配置到其他项目

导出 JSON 后，可将文件内容写入下载项目的 `src/yuani.config.json`。两个框架的文件格式一致。主题预设以实际色值保存，后续修改预设不会改变已下载项目。

```json
{
  "scheme": "system",
  "primary": "#087964",
  "neutral": "stone",
  "contrast": "high",
  "density": "standard",
  "radius": "soft",
  "fontSize": 14,
  "motion": "normal"
}
```

| 属性     | 可选值                     | 用途                                                  |
| -------- | -------------------------- | ----------------------------------------------------- |
| scheme   | light、dark、system        | 浅色、深色或跟随系统                                  |
| primary  | 六位十六进制色值           | 品牌原色，自动派生主按钮、悬停和选中项颜色            |
| neutral  | slate、stone、zinc         | 冷灰、暖灰、中性灰，控制画布、表面、边框和文字        |
| contrast | normal、high               | 主按钮与选中项文字的目标最低对比度分别为 4.5∶1 和 7∶1 |
| density  | compact、standard、relaxed | 间距步长为 3、4、5 px                                 |
| radius   | square、soft、round        | 直角、常规、圆润                                      |
| fontSize | 12 至 18 的整数            | 基准字号，单位为 px                                   |
| motion   | normal、reduced            | 动效强度。操作系统的减少动效设置优先                  |

省略属性会继承上层设置。可在子级显式指定 `contrast="normal"` 或 `neutral="slate"`，只还原相应维度。自定义组件应使用 `var(--yuani-primary)`、`var(--yuani-on-primary)`、`var(--yuani-surface)`、`var(--yuani-text)` 等语义变量。使用 `--yuani-brand` 取得原始品牌色时，需要自行检查可读性。

## 核对颜色

`themeContrast(settings, 'light')` 和 `themeContrast(settings, 'dark')` 分别返回两套实色。`primary` 是主按钮背景和选中项文本色，`onPrimary` 是按钮文字色，`primarySoft` 是选中项背景。`button` 和 `selection` 是对应的比值。文档显示两个比值中较低的一个，保留两位小数并向下取整。

这两个值只描述内置颜色组合。覆盖样式、透明度、图片背景和嵌套继承都可能改变实际渲染。调用计算函数时应传入合并后的设置，并在目标浏览器中验证最终页面。深浅色基于 CSS `light-dark()`，局部高对比和减少动效使用 `@scope`。使用旧浏览器时可导出变量 CSS，将已解析的主题直接应用到页面根节点。
