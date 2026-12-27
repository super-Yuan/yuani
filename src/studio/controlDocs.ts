import { families, primaryId, type ControlMode } from '../lib/controlFamilies.ts'
import { componentSource } from './importDocs.ts'

type Documentation = {
  intro: string
  cases: [file: string, name: string, hint: string][]
  props: [name: string, type: string, description: string][]
}
export type PublicControlId = "Button"
  | "ButtonGroup"
  | "Icon"
  | "Link"
  | "Badge"
  | "Tag"
  | "CountBadge"
  | "Avatar"
  | "Card"
  | "Motion"
  | "Typography"
  | "Conversations"
  | "MessageList"
  | "Bubble"
  | "MessageActions"
  | "Sources"
  | "Sender"
  | "Prompts"
  | "PromptTemplate"
  | "ModelPicker"
  | "ContextPicker"
  | "StreamText"
  | "Think"
  | "AgentSteps"
  | "ToolCall"
  | "TokenUsage"
  | "InlineAssistant"
  | "AiSuggestion"
  | "Clarification"
  | "AiCommand"
  | "ChangeSet"
  | "GenerativeView"
  | "Artifact"
  | "AgentCursor"
  | "AgentPlan"
  | "AgentTeam"
  | "AgentTrace"
  | "HumanHandoff"
  | "KnowledgeSearch"
  | "Citation"
  | "Confidence"
  | "RiskCheck"
  | "EvalSet"
  | "ReferenceAnswer"
  | "BlindVote"
  | "EvalRubric"
  | "ErrorLabels"
  | "RegressionCompare"
  | "QualityGate"
  | "EvalVerdict"
  | "AiWorkspace"
  | "ChatLayout"
  | "Copilot"
  | "AiCanvas"
  | "AiDock"
  | "CompareLayout"
  | "AiInspector"
  | "AiWelcome"
  | "ComponentTree"
  | "LayoutEditor"
  | "PropertyPanel"
  | "BindingEditor"
  | "EventEditor"
  | "DataLineage"
  | "AssemblyDebugger"
  | "PageNavigator"
  | "FieldExplorer"
  | "TransformEditor"
  | "ConditionEditor"
  | "ActionChain"
  | "StateInspector"
  | "BreakpointDebugger"
  | "ScenarioRunner"
  | "VersionCompare"
  | "Assistant"
  | "AiWriter"
  | "Extraction"
  | "FormulaEditor"
  | "FieldMapper"
  | "DataQuality"
  | "DataImporter"
  | "DataExporter"
  | "Layout"
  | "Flex"
  | "DragLayout"
  | "Resizable"
  | "Splitter"
  | "Scrollbar"
  | "Divider"
  | "Space"
  | "Grid"
  | "Form"
  | "FilterBuilder"
  | "CronEditor"
  | "InlineEdit"
  | "NumberKeyboard"
  | "Input"
  | "InputGroup"
  | "TagInput"
  | "MarkdownEditor"
  | "RichTextEditor"
  | "CodeEditor"
  | "Textarea"
  | "PasswordInput"
  | "SearchInput"
  | "PinInput"
  | "AutoComplete"
  | "Mentions"
  | "NumberInput"
  | "Select"
  | "MultiSelect"
  | "Cascader"
  | "TreeSelect"
  | "Transfer"
  | "DatePicker"
  | "DateRangePicker"
  | "DateTimePicker"
  | "TimeRangePicker"
  | "TimePicker"
  | "Checkbox"
  | "CheckboxGroup"
  | "Radio"
  | "RadioGroup"
  | "Segmented"
  | "Switch"
  | "Slider"
  | "Rating"
  | "ColorPicker"
  | "ImageCropper"
  | "SignaturePad"
  | "Upload"
  | "PageHeader"
  | "CommandPalette"
  | "Affix"
  | "FloatButton"
  | "NavigationMenu"
  | "Breadcrumb"
  | "Anchor"
  | "BackTop"
  | "ContextMenu"
  | "Dropdown"
  | "Pagination"
  | "Tabs"
  | "Steps"
  | "DataExplorer"
  | "LiquidFillChart"
  | "BulletChart"
  | "ChordChart"
  | "StreamChart"
  | "ViolinChart"
  | "PolarChart"
  | "CalendarHeatmap"
  | "Bar3DChart"
  | "BubbleChart"
  | "Histogram"
  | "RoseChart"
  | "DualAxisChart"
  | "ParallelCoordinates"
  | "WordCloudChart"
  | "MapChart"
  | "FlyLineChart"
  | "HeatmapChart"
  | "TreemapChart"
  | "SunburstChart"
  | "SankeyChart"
  | "GraphChart"
  | "BoxPlotChart"
  | "CandlestickChart"
  | "WaterfallChart"
  | "LineChart"
  | "BarChart"
  | "PieChart"
  | "AreaChart"
  | "ScatterChart"
  | "RadarChart"
  | "FunnelChart"
  | "GaugeChart"
  | "Kanban"
  | "GanttChart"
  | "Flowchart"
  | "MindMap"
  | "TextDiff"
  | "List"
  | "SortableList"
  | "VirtualList"
  | "InfiniteScroll"
  | "Statistic"
  | "QRCode"
  | "Watermark"
  | "Table"
  | "VirtualTable"
  | "TreeTable"
  | "EditableTable"
  | "Masonry"
  | "Calendar"
  | "Descriptions"
  | "Countdown"
  | "DraggableTree"
  | "Tree"
  | "Collapse"
  | "EventTimeline"
  | "Carousel"
  | "AudioPlayer"
  | "VideoPlayer"
  | "JsonViewer"
  | "DiffViewer"
  | "ImageCompare"
  | "FilePreview"
  | "ImagePreview"
  | "Tour"
  | "Dialog"
  | "Drawer"
  | "Popconfirm"
  | "Tooltip"
  | "Popover"
  | "Alert"
  | "Toast"
  | "Notification"
  | "Progress"
  | "Skeleton"
  | "Spinner"
  | "Empty"
  | "Result"
// A host may bind additional controls. Only published IDs resolve to examples.
export type HostControlId = string & {}
export type ControlId = PublicControlId | HostControlId
const keywords: Record<string, string> = {
  "Layout": "多层侧栏 布局记忆 自动折叠",
  "Form": "草稿 保存 恢复 自动保存 分区 只读 修改对比 draft autosave readonly section",
  "FilterBuilder": "字段对比 字段间比较 相对时间 相对日期 动态变量 命名视图 保存条件",
  "NumberInput": "区间 范围 单位 换算 科学计数法 指数 range unit scientific",
  "Select": "表格选择 弹窗选择 跨页多选 创建选项 table dialog allowCreate",
  "Upload": "上传 网络 分片 断点 续传 取消 暂停 重试 粘贴 chunk resume paste",
  "Dropdown": "多级菜单 子菜单 可搜索 多选 筛选",
  "Tabs": "标签页 新增 关闭 拖拽排序 溢出收纳 垂直 vertical",
  "Table": "列显隐 列设置 展开行 多列排序 命名视图 单元格选区 矩形选择 工作区",
  "EditableTable": "批量录入 批量粘贴 表格复制 Excel 选区 逐格校验",
  "Calendar": "年视图 资源排期 拖动日程 时间冲突",
  "Tree": "虚拟树 异步加载 编辑节点 复制子树 懒加载 virtual",
  "ImagePreview": "图片懒加载 渐进加载 加载失败",
  "Dialog": "缩放 全屏 拖动 关闭校验 拖拽弹窗",
  "Drawer": "底部操作 动作面板"
}
export function expansionKeywords(id: string) {
  return Object.hasOwn(keywords, id) ? keywords[id] : ''
}
const records: Record<string, Documentation> = {
  "Button": {
    "intro": "按钮触发明确的动作。试试处理异步发布、确认归档，或在同一组工具中切换多种格式。",
    "props": [
      [
        "mode",
        "button | group | split",
        "默认 button。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "icon / loading",
        "ReactNode / boolean",
        "图标与处理中状态。加载期间防止重复提交。"
      ],
      [
        "variant",
        "primary | secondary | danger",
        "默认 primary。次要操作用 secondary，危险操作用 danger。"
      ],
      [
        "type",
        "button | submit | reset",
        "默认 button。提交表单时显式指定 submit。"
      ],
      [
        "disabled / aria-busy",
        "boolean",
        "异步操作中禁用重复提交，并向辅助技术说明忙碌状态。"
      ],
      [
        "aria-pressed",
        "boolean",
        "切换型按钮用它表示已启用的格式，保留稳定的按钮名称。"
      ],
      [
        "children",
        "ReactNode",
        "直接放置 Button。用 aria-pressed 表示切换型按钮的选择状态。"
      ],
      [
        "direction",
        "horizontal | vertical",
        "默认横排，竖排使用上下键，横排使用左右键。"
      ],
      [
        "block",
        "boolean",
        "默认 false。开启后占满可用宽度，横排按钮等分。"
      ],
      [
        "disabled",
        "boolean",
        "通过原生 fieldset 禁用整组按钮，也可单独禁用一项。"
      ],
      [
        "aria-label / aria-labelledby",
        "string",
        "为整组操作提供名称。图标按钮也需要单独命名。"
      ],
      [
        "ref",
        "Ref<HTMLFieldSetElement>",
        "指向外层 fieldset。"
      ],
      [
        "items",
        "DropdownItem[]",
        "展开菜单中的可用操作。"
      ],
      [
        "onClick / onSelect",
        "MouseEventHandler / (value: string) => void",
        "主按钮和菜单选项分别触发。"
      ],
      [
        "open / defaultOpen / onOpenChange",
        "boolean / boolean / (open: boolean) => void",
        "控制菜单展开。"
      ]
    ],
    "cases": [
      [
        "PublishReport",
        "异步发布",
        "发布周报，等待完成后撤回"
      ],
      [
        "ArchiveFile",
        "二次确认",
        "归档文件，取消或撤销操作"
      ],
      [
        "EditorActions",
        "格式工具",
        "组合文字样式，再清除格式"
      ],
      [
        "MapGroup",
        "港湾地图",
        "切换地点，使用竖排按钮放大、缩小和还原地图。"
      ],
      [
        "TypeGroup",
        "题签排印",
        "编辑题签文字，叠加粗体、斜体与下划线。"
      ],
      [
        "MixerGroup",
        "声景控制台",
        "切换曲目并控制波形动画，模拟播放与暂停。"
      ],
      [
        "SplitAction",
        "分裂按钮",
        "直接发送校样，或从箭头菜单切换收件范围。发送时禁用两侧操作。"
      ]
    ]
  },
  "Icon": {
    "intro": "用图标辅助识别操作与状态。内置 56 枚图标，支持按名称调用或传入 Lucide 组件。独立传意时请提供 label。",
    "props": [
      [
        "name",
        "IconName | LucideIcon",
        "内置名称可从 iconNames 获取，也可传入 Lucide 图标组件。"
      ],
      [
        "size / strokeWidth",
        "number | string",
        "默认尺寸 20px、描边宽度 2。"
      ],
      [
        "color / fill",
        "string",
        "默认继承文字颜色，不填充。"
      ],
      [
        "rotate / spin",
        "number / boolean",
        "静态旋转角度与持续转动。系统偏好减少动态效果时关闭持续转动。"
      ],
      [
        "label / aria-label",
        "string",
        "提供名称后作为图片朗读。已有文字说明时省略，默认作为装饰图形。"
      ],
      [
        "ref",
        "Ref<SVGSVGElement>",
        "指向原生 SVG 元素。"
      ]
    ],
    "cases": [
      [
        "FindIcon",
        "图标检索",
        "按中英文搜索，切换尺寸并查看调用代码。"
      ],
      [
        "WeatherIcon",
        "湖畔天气",
        "切换天气和昼夜，观察图标、温度和背景变化。"
      ],
      [
        "SyncIcon",
        "手记归档",
        "开始归档、暂停再继续，查看进度和状态图标。"
      ]
    ]
  },
  "Link": {
    "intro": "用原生链接指向页面、章节或可下载文件。禁用时移除目标地址并退出 Tab 顺序，新窗口打开时自动添加 noopener。",
    "props": [
      [
        "href / target / rel",
        "string",
        "沿用原生链接属性，target 为 _blank 时追加 noopener。"
      ],
      [
        "tone",
        "primary | default | muted | danger",
        "默认使用主题色。"
      ],
      [
        "underline",
        "hover | always | none",
        "默认悬停和键盘聚焦时显示下划线。"
      ],
      [
        "disabled",
        "boolean",
        "默认 false。禁用时移除 href，不触发点击回调。"
      ],
      [
        "download",
        "boolean | string",
        "直接使用浏览器下载，也可指定文件名。"
      ],
      [
        "ref",
        "Ref<HTMLAnchorElement>",
        "指向链接元素。"
      ]
    ],
    "cases": [
      [
        "ChapterLink",
        "章节定位",
        "点击目录前往章节，手动滚动时目录同步更新。"
      ],
      [
        "ResourceLink",
        "开发书架",
        "收藏常用文档，筛选书签并在新标签页打开。"
      ],
      [
        "DownloadLink",
        "行前清单",
        "核对时间，下载纯文本或 Markdown 文件。"
      ]
    ]
  },
  "Badge": {
    "intro": "用简短文字和颜色传达进度、数量或异常。试试从失败恢复、处理未读消息，或按状态筛选任务。",
    "props": [
      [
        "mode",
        "status | count",
        "默认 status。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "tone",
        "neutral | primary | success | warning | danger | info",
        "默认 neutral。用文字说明状态，颜色作为补充。"
      ],
      [
        "children",
        "ReactNode",
        "可以组合短文本、数字和图标。需要点击时，把标签放进按钮。"
      ],
      [
        "role",
        "status",
        "需要播报动态结果时，给持续挂载的状态容器加上 status。"
      ],
      [
        "count",
        "number",
        "要显示的数量，默认 0。"
      ],
      [
        "max",
        "number",
        "默认上限 99，超出显示 99+。"
      ],
      [
        "showZero",
        "boolean",
        "默认隐藏零值。"
      ],
      [
        "dot",
        "boolean",
        "以圆点代替数量。"
      ],
      [
        "aria-label",
        "string",
        "为徽标提供描述，例如未读消息数。"
      ]
    ],
    "cases": [
      [
        "DeploymentStatus",
        "构建状态",
        "重试失败的构建，跟踪进度"
      ],
      [
        "InboxCounts",
        "未读计数",
        "逐条或全部标为已读"
      ],
      [
        "TaskFilters",
        "任务筛选",
        "切换状态，查看数量与空态"
      ],
      [
        "MessageBadge",
        "未读会话",
        "逐条或批量标记会话已读"
      ],
      [
        "LimitBadge",
        "待审队列",
        "模拟任务增减，切换显示上限"
      ],
      [
        "DotBadge",
        "更新速览",
        "查看新内容，逐项消除提示点"
      ]
    ]
  },
  "Tag": {
    "intro": "用标签标记内容、切换选中状态或移除已选项。标签组支持单选、多选和折叠，收起后仍会提示隐藏的已选数量。",
    "props": [
      [
        "mode",
        "single | group",
        "默认 single。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "tone / icon",
        "neutral | primary | success | warning | danger | info / ReactNode",
        "设置色调和单标签前置图标，默认 primary。"
      ],
      [
        "checkable / checked / defaultChecked",
        "boolean",
        "单标签可选、受控选中值和非受控初值。传 checked 或 defaultChecked 时默认可选。"
      ],
      [
        "onChange",
        "(checked: boolean) => void | (values: string[]) => void",
        "单标签返回是否选中。标签组返回已选值数组，单选模式再次点击可取消。"
      ],
      [
        "closable / onClose",
        "boolean / () => void | (value: string) => void",
        "显示移除按钮。传 onClose 时由外部删除标签或更新 options。省略时由组件隐藏。可选标签聚焦后支持 Delete 和退格键移除。"
      ],
      [
        "options",
        "readonly (string | TagOption)[]",
        "组内标签含唯一 value，可设 label、icon、tone、disabled、closable。方向键、Home 和 End 可移动焦点。"
      ],
      [
        "selection / maxVisible",
        "multiple | single | none / number",
        "组内默认多选，none 关闭选择。超过 maxVisible 时折叠，可随时展开。"
      ],
      [
        "value / defaultValue",
        "readonly string[]",
        "标签组的受控选中值或初始值，折叠不改变选择。"
      ],
      [
        "disabled / name / form",
        "boolean / string / string",
        "禁用操作。标签组可用 name 和 form 提交已选项，每个启用的选项提交一次。"
      ]
    ],
    "cases": [
      [
        "PackingTags",
        "可关闭的行李标签",
        "逐件核对出行物品，移除已装箱的物品，支持撤销。"
      ],
      [
        "PriorityTags",
        "可选的优先标记",
        "用带图标和不同色调的单标签标记稿件，查看优先处理队列。"
      ],
      [
        "TopicTags",
        "多选专题筛选",
        "点选多个主题筛选阅读清单，用方向键切换标签焦点。"
      ],
      [
        "SkillTags",
        "折叠标签组",
        "在技能库中选择培训方向，展开更多技能，切换单选和多选。"
      ]
    ]
  },
  "Avatar": {
    "intro": "用照片、插画或姓名缩写标识成员。图片加载失败时保留备用内容，成员较多时可用头像组折叠和展开。",
    "props": [
      [
        "mode",
        "single | group",
        "默认 single。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "src / name",
        "string",
        "头像地址与显示名称。缺图时依次使用自定义内容、姓名缩写或默认图标。"
      ],
      [
        "size",
        "number",
        "直径或边长，默认 40，支持 16 至 256 像素。"
      ],
      [
        "shape",
        "'circle' | 'square'",
        "默认圆形，也可显示圆角方形。"
      ],
      [
        "tone",
        "'primary' | 'success' | 'warning' | 'neutral' | 'info'",
        "备用头像的配色。"
      ],
      [
        "status",
        "'online' | 'away' | 'busy' | 'offline'",
        "右下角显示状态点，无障碍名称同步说明状态。"
      ],
      [
        "items",
        "readonly AvatarProps[]",
        "组内成员。可指定稳定的 key 和 buttonProps，让成员支持点击与键盘操作。"
      ],
      [
        "maxCount / size",
        "number",
        "默认显示 3 位成员，组内尺寸默认 36 像素。"
      ]
    ],
    "cases": [
      [
        "ProfileAvatar",
        "个人名片",
        "更换插画、形状或姓名缩写"
      ],
      [
        "StatusAvatar",
        "语音状态",
        "切换在线状态，测试邀请反馈"
      ],
      [
        "GroupAvatar",
        "项目成员",
        "展开头像组并添加协作者"
      ],
      [
        "ReviewGroupAvatar",
        "设计评审",
        "切换评审名单，展开头像组查看其余成员。"
      ]
    ]
  },
  "Card": {
    "intro": "把同一件事的内容和操作放在一起。试试带封面的路线卡、需要回复的会议邀请，或直接把卡片用作选项。",
    "props": [
      [
        "children",
        "ReactNode",
        "组合封面、标题、内容和操作区。标题层级由所在页面决定。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "默认内边距 20px，圆角 14px。封面铺满时把内边距移到正文区。"
      ],
      [
        "ref",
        "Ref<HTMLDivElement>",
        "拿到外层容器。整卡选择时配合原生单选框，避免嵌套按钮。"
      ]
    ],
    "cases": [
      [
        "TrailStory",
        "图文卡片",
        "收藏路线，展开行程详情"
      ],
      [
        "ReviewInvite",
        "会议邀请",
        "回复邀请，更新出席人数"
      ],
      [
        "UsageCard",
        "存储用量",
        "模拟清理，查看容量变化"
      ],
      [
        "LayoutChoice",
        "布局选择",
        "点击整张卡片切换布局"
      ]
    ]
  },
  "Motion": {
    "intro": "从预设或关键帧开始，为界面组件添加路径、共享元素转场、滚动联动、物理弹簧与数字翻牌。用时间轴协调多个组件。自动遵循全局与系统的减弱动效设置。",
    "props": [
      [
        "children",
        "ReactNode",
        "动效容器内的内容。需要保留输入状态时，用 show 切换显隐。"
      ],
      [
        "preset",
        "rise | fade | slide | scale | flip | blur | pop | shake | pulse",
        "默认 rise 上浮。可切换为淡入、从左滑入、缩放、翻转、模糊、弹出、抖动或脉冲。"
      ],
      [
        "trigger",
        "mount | manual | hover | press | inView",
        "默认挂载时播放。manual 等待 replayKey 改变，hover 和 press 支持键盘，inView 在进入可视区时播放。"
      ],
      [
        "once",
        "boolean",
        "inView 默认只播放一次。设为 false 后，每次重新进入可视区都会播放。"
      ],
      [
        "show",
        "boolean",
        "默认显示。设为 false 时先退场再隐藏，内部组件保持挂载。"
      ],
      [
        "replayKey",
        "string | number",
        "改变此值从头播放，无需重新挂载内容。"
      ],
      [
        "duration / exitDuration",
        "number",
        "入场默认 360 毫秒，退场默认取入场时长的 68%。两者均可在 0 到 10000 毫秒内调整。"
      ],
      [
        "delay",
        "number",
        "播放前的等待时间，单位为毫秒。"
      ],
      [
        "easing",
        "standard | out | in-out | spring | linear",
        "默认 standard。选择 spring 可让动作在结束前轻微回弹。"
      ],
      [
        "frames",
        "readonly MotionFrame[]",
        "用 2 到 64 个关键帧代替预设。每帧可设置 x、y 和 blur（像素）、rotate（度）、scale、opacity 和 offset（0 到 1）。"
      ],
      [
        "progress",
        "number",
        "传入 0 到 1 之间的值，停在对应进度。解除控制后再自动播放。"
      ],
      [
        "paused",
        "boolean",
        "暂停或继续播放。"
      ],
      [
        "speed",
        "number",
        "播放倍速范围 0.1 到 4。默认 1，0.5 为半速，2 为双倍速。"
      ],
      [
        "stagger",
        "number",
        "相邻直接子元素开始播放的间隔，单位为毫秒。"
      ],
      [
        "layout",
        "boolean",
        "用 FLIP 动画衔接直接子元素的新旧位置。排序时为每一项使用稳定的 key。"
      ],
      [
        "onProgress",
        "(progress: number) => void",
        "接收 0 到 1 之间的播放进度，可同步外部进度条。"
      ],
      [
        "onFinish",
        "(phase: 'enter' | 'exit') => void",
        "播放完成时返回入场或退场阶段。"
      ],
      [
        "path",
        "string",
        "用 SVG 路径指令和数值描述位移。从 M0 0 开始，正向为向右和向下，单位为像素。播放完成后停在终点。"
      ],
      [
        "rotateAlongPath",
        "boolean",
        "开启后朝路径切线方向旋转。图形初始朝向应向右。"
      ],
      [
        "sharedId",
        "string",
        "同一次更新中，在两个布局间切换同一标识的元素，自动平移缩放。同一作用域内仅保留一个可见实例。用 data-motion-scope 隔离独立区域。"
      ],
      [
        "scroll",
        "boolean | MotionScroll",
        "开启后由滚动位置控制进度。source 默认 nearest，跟随最近可滚动祖先，也可指定 window。axis 默认 y，横向用 x。"
      ],
      [
        "scroll.start / scroll.end",
        "number",
        "滚动区间起止比例默认 0 和 1。动画只在该区间内推进，向上滚动时可回退。"
      ],
      [
        "spring",
        "MotionSpring",
        "传入物理参数后按弹簧运动推算时长。设置 duration 可指定时长。easing 中的 spring 是预设回弹曲线。"
      ],
      [
        "spring.mass / spring.stiffness",
        "number",
        "质量默认 1，刚度默认 170。提高质量会降低振动频率，提高刚度会加快回弹。"
      ],
      [
        "spring.damping / spring.velocity",
        "number",
        "阻尼默认 18，初速度默认 0。增加阻尼可以减少过冲。"
      ],
      [
        "value",
        "number",
        "传入数字后直接渲染翻牌读数。数值变化时自动翻动，默认 520 毫秒。单位和货币符号放在容器外。"
      ],
      [
        "precision",
        "number",
        "翻牌读数保留 0 到 6 位小数。"
      ],
      [
        "grouping",
        "boolean",
        "翻牌读数默认显示千分位分隔符。设为 false 可关闭。"
      ],
      [
        "timeline",
        "readonly MotionTrack[]",
        "为直接子元素分别安排轨道，共用 progress、paused、speed 和 replayKey。每个目标限一条轨道，多段动作使用 frames。"
      ],
      [
        "timeline[].target",
        "number",
        "目标为从 0 开始的直接子元素序号。每个目标应渲染为单个 HTML 元素。"
      ],
      [
        "timeline[].at / timeline[].duration",
        "number",
        "at 是从时间轴起点算起的毫秒数，省略则接续上一轨。duration 单独设置该轨时长。可在轨道上指定 preset、frames、path、rotateAlongPath、easing 或 spring。"
      ]
    ],
    "cases": [
      [
        "MotionStudio",
        "动画工作台",
        "切换动效预设，比较时长和缓动曲线"
      ],
      [
        "MotionPath",
        "路径动画",
        "切换直航与绕行，观察飞机沿曲线自动转向"
      ],
      [
        "MotionShared",
        "共享元素转场",
        "展开播放器再收起，追踪封面的位置和尺寸"
      ],
      [
        "MotionScroll",
        "滚动进度联动",
        "滚动游记或跳转章节，让太阳跟随阅读进度升起"
      ],
      [
        "MotionSpring",
        "物理弹簧",
        "调节质量、刚度与阻尼，比较不同的回弹轨迹"
      ],
      [
        "MotionNumber",
        "数字翻牌",
        "模拟入账与退款，观察余额跨零和千分位变化"
      ],
      [
        "MotionTimeline",
        "多组件时间轴",
        "编排推送回执的四条轨道，切换串行与重叠播放"
      ],
      [
        "MotionPresence",
        "进出场与状态保留",
        "收起再展开，检查编辑内容是否保留"
      ],
      [
        "MotionSequence",
        "关键帧与进度",
        "拖动播放进度，逐帧查看位移、旋转与缩放"
      ],
      [
        "MotionList",
        "错峰与重排",
        "让列表逐项入场，调整顺序时跟踪每一项"
      ],
      [
        "MotionGesture",
        "指针与按压",
        "用悬停、按压或键盘体验操作反馈"
      ],
      [
        "MotionViewport",
        "滚动入场",
        "滚动内容，比较首次进入与重复触发"
      ]
    ]
  },
  "Typography": {
    "intro": "统一标题、段落和辅助文字的字号与行高。可按行数截断长文、展开全文，或一键复制未截断的文本。",
    "props": [
      [
        "mode",
        "text | highlight",
        "默认 text。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "variant",
        "'title' | 'subtitle' | 'body' | 'caption'",
        "默认 body，依次对应二级标题、三级标题、段落与行内文字。"
      ],
      [
        "as",
        "span / div / p / blockquote / h1–h6",
        "按文档层级选择语义标签，不改变字级。"
      ],
      [
        "tone",
        "'default' | 'muted' | 'primary' | 'success' | 'warning' | 'danger'",
        "设置文字语义颜色。"
      ],
      [
        "strong / mark",
        "boolean",
        "加粗或增加荧光标记。"
      ],
      [
        "lines / expandable",
        "number / boolean",
        "限制显示行数，允许展开时仅在溢出后出现按钮。"
      ],
      [
        "copyable",
        "boolean",
        "复制文字。剪贴板不可用时选中内容供手动复制。"
      ],
      [
        "text",
        "string",
        "原文。保留换行，以纯文本渲染。"
      ],
      [
        "query / defaultQuery",
        "string",
        "受控关键词或初始关键词。忽略首尾空格，空值关闭标记。"
      ],
      [
        "onQueryChange",
        "(query: string) => void",
        "搜索词变化时回调。"
      ],
      [
        "onMatchSelect",
        "(index: number, start: number, end: number) => void",
        "定位匹配项时返回从 0 开始的序号和原文位置，end 为开区间。"
      ],
      [
        "caseSensitive / hideSearch",
        "boolean",
        "区分大小写，或隐藏内置搜索栏以配合外部搜索。"
      ],
      [
        "placeholder / aria-label",
        "string",
        "输入提示与无障碍名称。"
      ]
    ],
    "cases": [
      [
        "ReaderType",
        "山间随笔",
        "切换字号，展开文章并添加书签"
      ],
      [
        "QuoteType",
        "摘句卡片",
        "标记金句，复制出处或换一句"
      ],
      [
        "ProofType",
        "文稿校对",
        "逐条采纳修改建议，撤销上一次操作"
      ],
      [
        "FeedbackHighlights",
        "回访原文",
        "输入关键词或选择常用词，在反馈中循环查看命中位置。"
      ],
      [
        "ManualHighlights",
        "操作手册",
        "区分大小写，按原样查找含括号、加号的代码片段。"
      ],
      [
        "InterviewHighlights",
        "访谈摘录",
        "用统一的搜索框过滤多条访谈，并在每一条中高亮关键词。"
      ]
    ]
  },
  "Conversations": {
    "intro": "浏览和检索会话，切换当前话题，置顶常用项目或新建草稿。业务端通过稳定 ID 维护每条会话的正文和未发送消息。",
    "props": [
      [
        "items",
        "readonly ConversationItem[]",
        "每项提供唯一字符串 id 和标题 title，可选摘要 summary、时间文本 time、置顶标记 pinned。置顶项优先，组内顺序与传入顺序一致。"
      ],
      [
        "selectedId / defaultSelectedId",
        "string",
        "受控选中 ID 或非受控的初始选中 ID。搜索仅改变可见范围。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选择一条会话时传回 ID，用于切换消息、草稿或详情。"
      ],
      [
        "onPin",
        "(id: string, pinned: boolean) => void",
        "启用置顶按钮。回调接收新的置顶状态，由调用方更新 items。"
      ],
      [
        "onNew",
        "() => void",
        "启用新建按钮，点击后清空搜索词并通知调用方创建会话。"
      ],
      [
        "searchable / aria-label",
        "boolean / string",
        "默认按标题和摘要检索，传 false 隐藏搜索框。可为多个列表设置不同的无障碍名称。"
      ]
    ],
    "cases": [
      [
        "ProjectConversations",
        "项目会话",
        "输入标题或摘要筛选项目。选择一条查看最近对话，置顶后仍保留选中项。"
      ],
      [
        "DraftConversations",
        "草稿保留",
        "创建独立会话，切换后继续编辑未发送的草稿。提交后更新会话标题和消息预览。"
      ],
      [
        "SearchConversations",
        "分组检索",
        "按团队缩小范围后检索摘要，标记待办为完成，也可切换到仅看未处理。"
      ]
    ]
  },
  "MessageList": {
    "intro": "用消息数组拼接多轮对话，复用 Bubble 的文本、Markdown、生成状态和消息操作。默认跟随新回复，向上阅读时保留位置，支持追加历史与外部选中定位。",
    "props": [
      [
        "virtual / searchable",
        "boolean / boolean",
        "按需开启可变行高虚拟滚动和历史定位，Enter 查找下一条，Shift + Enter 查找上一条。"
      ],
      [
        "items[].group / items[].branch",
        "string / string",
        "连续分组只显示一次标题，未指定分支的记录在所有分支中可见。"
      ],
      [
        "branch / onBranchChange",
        "string / (branch: string) => void",
        "指定当前分支，可配合 selectedId 定位跨分支记录。未受控时跟随外部选中项。"
      ],
      [
        "items",
        "readonly MessageItem[]",
        "按时间顺序传入消息，每项需有唯一且稳定的字符串 id、content。其余属性与 Bubble 一致，例如 role、name、format、status、onRetry 和 onFeedback。流式更新时保持 id 并传入新数组。"
      ],
      [
        "height",
        "number",
        "滚动区最大高度，默认 360 像素。消息较少时按内容收缩。"
      ],
      [
        "follow",
        "boolean",
        "默认开启，首屏定位最新回复，滚动离开底部后暂停跟随。关闭时从顶部开始，仍可手动回到底部。"
      ],
      [
        "selectedId / defaultSelectedId",
        "string",
        "受控或初始选中 ID。选中变化时仅滚动内部列表，消息加载后也会定位。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "设置后每条消息显示独立操作，回传消息 ID，适合引用、标记或查看关联记录。"
      ],
      [
        "selectLabel",
        "string",
        "每条消息的操作文案，默认「选中消息」。"
      ],
      [
        "onLoadMore / loading",
        "() => void / boolean",
        "提供回调后在顶部显示加载按钮。请求中传入 loading，将历史记录放到数组开头，全部加载后移除回调。"
      ],
      [
        "emptyText",
        "string",
        "列表为空时的提示，默认「还没有消息」。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "滚动区无障碍名称默认「消息列表」，类名与样式作用于外层容器。"
      ]
    ],
    "cases": [
      [
        "BranchArchive",
        "分支与虚拟滚动",
        "切换两个分支，在 600 条消息中查找历史，点击定位跨组消息。"
      ],
      [
        "ThreadMessages",
        "引用追问",
        "选中消息填入 Sender 草稿，补充问题后发送，查看本地检索结果。"
      ],
      [
        "LiveMessages",
        "跟随流式回复",
        "开始播放清单，暂停或恢复。向上查看历史后，点「有新消息」回到底部。"
      ],
      [
        "HistoryMessages",
        "历史与定位",
        "加载更早记录，保持原阅读位置。标记任一消息，或从工具栏定位到首条和末条。"
      ]
    ]
  },
  "Bubble": {
    "intro": "展示用户、助手与系统消息。接收增量内容，支持 Markdown、复制原文、重新生成与可撤销的回答评价。",
    "props": [
      [
        "versions / version / onVersionChange",
        "readonly string[] / number / (index: number) => void",
        "完整回答列表。索引从 0 开始，默认最新一条。切换回传目标索引，复制和评价跟随当前版本。"
      ],
      [
        "onFeedbackDetail",
        "(text: string) => void",
        "开启详细反馈。输入非空说明后提交，最多 500 字。按 Esc 收起，版本切换后清空草稿。"
      ],
      [
        "media / allowRemoteMedia",
        "readonly BubbleMedia[] / boolean",
        "每项提供 type（image、audio 或 video）、src 和 label。默认只加载本地资源，远程 HTTP(S) 媒体需要显式开启。"
      ],
      [
        "embedded",
        "ReactNode / VNodeChild",
        "插入宿主构造的界面组件，可与回答版本共享状态。"
      ],
      [
        "role / name",
        "'assistant' | 'user' | 'system' / string",
        "默认助手消息，按角色布局，可指定展示名称。"
      ],
      [
        "content",
        "string",
        "当前完整内容。流式接收时，由调用方拼接分段并更新该值。"
      ],
      [
        "format",
        "'text' | 'markdown'",
        "默认纯文本。Markdown 模式保留换行，不执行 HTML，外部图片显示说明文字。"
      ],
      [
        "status",
        "'loading' | 'streaming' | 'done' | 'stopped' | 'error'",
        "默认 done。准备与生成期间隐藏操作，停止或出错时可以保留部分内容。"
      ],
      [
        "copyable",
        "boolean",
        "是否显示复制原文按钮。默认仅助手消息显示，需浏览器允许写入剪贴板。"
      ],
      [
        "onRetry",
        "() => void",
        "重新生成或重试。由调用方发起请求并切换状态，组件不会自动访问模型。"
      ],
      [
        "feedback / onFeedback",
        "'up' | 'down' | null / (value: BubbleFeedback) => void",
        "提供回调后，生成完成的非空答复支持评价。重复点击传回 null。传入 feedback 可按消息 ID 管理选中状态。"
      ]
    ],
    "cases": [
      [
        "MediaResponse",
        "多版本放映提案",
        "播放本地短片，切换回答版本并在内嵌预约卡中报名。"
      ],
      [
        "StreamBubble",
        "流式回答",
        "用本地文本分段演示生成简报。随时停止、继续，完成后可以复制原文或重新生成。"
      ],
      [
        "ReviewBubble",
        "答复评估",
        "切换两种邀请语气，独立记录每个版本的评价，再次点选即可撤回。"
      ],
      [
        "RetryBubble",
        "失败重试",
        "演练超时后的重试和取消。打开模拟断网可复现失败，关闭后重试恢复。"
      ]
    ]
  },
  "MessageActions": {
    "intro": "把复制、评价、重试和自定义操作放在任意消息下方。可与 Bubble、Sender 或自己的内容区组合，业务操作由调用方处理。",
    "props": [
      [
        "versions / version / onVersionChange",
        "readonly string[] / number / (index: number) => void",
        "完整回答列表。索引从 0 开始，默认最新一条。切换回传目标索引，复制和评价跟随当前版本。"
      ],
      [
        "onFeedbackDetail",
        "(text: string) => void",
        "开启详细反馈。输入非空说明后提交，最多 500 字。按 Esc 收起，版本切换后清空草稿。"
      ],
      [
        "content",
        "string",
        "消息纯文本或 Markdown 源文。复制始终使用原始内容，未授权访问剪贴板时提示手动复制。"
      ],
      [
        "status",
        "BubbleStatus",
        "默认 done。loading、streaming 时仅保留自定义操作。error 时重试按钮显示「重试」，stopped 和 done 时显示「重新生成」。"
      ],
      [
        "copyable",
        "boolean",
        "默认开启，内容为空时自动隐藏。"
      ],
      [
        "onFeedback",
        "(value: 'up' | 'down' | null) => void",
        "提供时，已完成且有内容的消息显示评价按钮。重复选择相同反馈可撤销并返回 null。"
      ],
      [
        "feedback",
        "BubbleFeedback",
        "受控评价。省略时内部记录本条回答的反馈，更换内容后重置。可传 null 清空受控值。"
      ],
      [
        "onRetry",
        "() => void",
        "触发重试或重新生成。调用方管理请求与状态。"
      ],
      [
        "items / onAction",
        "readonly MessageAction[] / (id: string) => void",
        "自定义操作需有唯一字符串 id 与 label，支持 disabled 和表示切换状态的 pressed。未提供回调时禁用。"
      ],
      [
        "disabled",
        "boolean",
        "禁用全部操作，保留评价和选中状态。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "工具组无障碍名称默认「消息操作」，可传入类名与样式。"
      ]
    ],
    "cases": [
      [
        "VersionFeedback",
        "多版本与详细反馈",
        "切换回答，提交当前版本的反馈说明。重新生成后新版本加入历史。"
      ],
      [
        "AnswerActions",
        "建议与评价",
        "复制回答，试试评价、撤销和重新生成。采用建议后更新草稿。"
      ],
      [
        "ReviewActions",
        "自定义工具栏",
        "收藏消息，引用到发送框，编辑后预览回复。无草稿时清空操作自动禁用。"
      ],
      [
        "RetryActions",
        "失败重试",
        "从失败状态重试，生成中可取消，完成后可重新生成。"
      ]
    ]
  },
  "Sources": {
    "intro": "将回答关联到报告、知识库或业务记录。通过稳定 ID 同步选中项，展开摘录查看上下文，也可跳转原始网页。",
    "props": [
      [
        "mode / text",
        "'list' | 'inline' / string",
        "默认列表。行内模式将正文里的 [1]、[2] 关联到来源，缺省时仅显示引用序号。"
      ],
      [
        "items[].content / items[].page",
        "string / number",
        "在原文中精确高亮首处摘录。页码从 1 开始，提供外链时用 #page= 参数指向对应页。"
      ],
      [
        "onLocate",
        "(id: string, page: number) => void",
        "点击定位按钮，按来源标识和页码通知宿主文档阅读器。"
      ],
      [
        "items",
        "readonly SourceItem[]",
        "每项提供唯一字符串 id 和 title，可选 excerpt 纯文本摘录、url 原文地址。仅允许不含凭据的 HTTP 或 HTTPS 绝对地址。"
      ],
      [
        "title",
        "string",
        "标题与无障碍名称，默认“引用来源”。"
      ],
      [
        "selectedId / defaultSelectedId",
        "string",
        "受控选中 ID 或初始选中 ID。选中后展开摘录，再次点击可收起且保留选中状态。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "点击来源时传回 ID，可联动记录详情或更新外部选中项。"
      ]
    ],
    "cases": [
      [
        "PageCitations",
        "行内引用与定位",
        "点击回答里的引用序号，高亮原文并联动文档页码。"
      ],
      [
        "ResearchSources",
        "报告溯源",
        "展开研究记录，联动对应的改进建议，也可从建议处反向切换依据。"
      ],
      [
        "SearchSources",
        "知识检索",
        "搜索标题或摘录，查看匹配的文档并跳转原文。尝试无匹配和清空搜索。"
      ],
      [
        "CompareSources",
        "版本核对",
        "对照新旧手册的入场时间，先预览出处，确认后再更新答复。"
      ]
    ]
  },
  "Sender": {
    "intro": "编写多行指令，从建议填入草稿，或停止正在生成的回复。默认 Enter 发送、Shift + Enter 换行，输入法选词时不会触发发送。请求由调用方处理。",
    "props": [
      [
        "voice / voiceLang",
        "boolean / string",
        "显式开启浏览器语音识别，默认 zh-CN。点击后才请求使用麦克风。浏览器服务可能在线识别，失败可继续键入。"
      ],
      [
        "attachments / files / onFilesChange",
        "boolean / readonly File[] / (files: File[]) => void",
        "启用本地多附件与截图粘贴。可逐个移除，支持仅提交附件。组件不上传文件。"
      ],
      [
        "mentions / commands / onCommand",
        "PromptItem[] / (PromptItem & {text?: string})[] / (id: string) => void",
        "输入 @ 或 / 调出匹配项，用方向键和回车填入草稿，Esc 取消。命令仅通知宿主，不自动发送。"
      ],
      [
        "value / defaultValue",
        "string",
        "受控文本或初始草稿。默认空字符串。"
      ],
      [
        "onValueChange / onChange",
        "(value: string) => void",
        "输入、选择建议或清空时接收完整草稿。两个回调等效，任选其一。"
      ],
      [
        "onSend",
        "(value: string, files: File[]) => void",
        "确认发送后接收去掉首尾空白的文本和所选附件，上传与持久化由宿主处理。"
      ],
      [
        "busy / onStop",
        "boolean / () => void",
        "生成中锁定输入，点击停止或输入框中按 Esc 请求取消。外部中止请求并复位 busy。"
      ],
      [
        "submitKey",
        "'enter' | 'mod-enter'",
        "默认 Enter 发送。mod-enter 需按 Ctrl 或 ⌘ 加 Enter 发送，单独回车换行。"
      ],
      [
        "allowEmpty / clearOnSend",
        "boolean",
        "默认不允许空白发送，提交时默认清空。异步失败后需要重试时可关闭清空并自行处理成功状态。"
      ],
      [
        "suggestions",
        "readonly (PromptItem & { text: string })[]",
        "选择建议将 text 填入输入框并聚焦，仍需手动确认。"
      ],
      [
        "maxLength / rows / maxRows",
        "number",
        "默认限制 2000 个 UTF-16 单元。高度根据内容从 2 行增长到 7 行，超出时可滚动。"
      ],
      [
        "sendLabel / stopLabel / caption",
        "string",
        "发送和停止按钮文案，以及输入框底部的辅助说明。"
      ],
      [
        "busyCaption",
        "string",
        "锁定输入时替换默认的生成中动效和文案，例如方案已就绪、等待确认。"
      ],
      [
        "placeholder / aria-label",
        "string",
        "输入提示与输入框的无障碍名称。"
      ],
      [
        "disabled / inputRef",
        "boolean / { current: HTMLTextAreaElement | null }",
        "禁用输入和操作，或通过引用定位原生输入框。"
      ]
    ],
    "cases": [
      [
        "RichComposer",
        "语音、附件与指令",
        "粘贴截图或选择附件，输入 @ 引用项目、/ 插入命令。确认后在本地显示提交内容。语音识别需浏览器支持和麦克风授权。"
      ],
      [
        "BriefSender",
        "需求起草",
        "从模板起草页面需求，编辑后发送，随时取回上一条指令。"
      ],
      [
        "SummarySender",
        "生成与停止",
        "在本地逐条提取会议要点，停止后保留当前结果，可继续生成。"
      ],
      [
        "ChatComposer",
        "对话自由组合",
        "组合资料选择、用量统计、消息列表和发送框。切换上下文，发送后查看公开摘要、逐字回复和操作反馈。"
      ],
      [
        "ReviewSender",
        "修订重发",
        "保留多行原稿，使用 Ctrl 或 ⌘ + Enter 提交，回看并恢复之前的版本。"
      ]
    ]
  },
  "Prompts": {
    "intro": "用提示卡片或快捷短语引导提问。选项可驱动数据查询、填充输入框或更新后续问题。每次选择只返回选项标识。",
    "props": [
      [
        "items",
        "readonly PromptItem[]",
        "每项提供唯一且非空的 id 和 label。可选 description、disabled 与 icon。"
      ],
      [
        "mode",
        "'chips' | 'cards'",
        "默认 chips 紧凑排列，cards 展示图标、标题和描述。"
      ],
      [
        "selectedId / defaultSelectedId",
        "string",
        "当前选择或初始选择。传入空字符串可使操作不保留选中效果。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "鼠标点击或键盘激活时返回对应 id。重复激活也会触发。"
      ],
      [
        "items[].icon",
        "'sparkles' | 'search' | 'chart' | 'write'",
        "分别表示灵感、检索、分析和写作。默认 sparkles。"
      ],
      [
        "disabled / items[].disabled",
        "boolean",
        "禁用整组或单项，保留内容和当前选择。"
      ],
      [
        "aria-label",
        "string",
        "选项组的无障碍名称，默认“提示词”。"
      ]
    ],
    "cases": [
      [
        "ExplorePrompts",
        "数据探索",
        "选择分析问题，切换日期，用本地到访记录计算并更新统计结果。"
      ],
      [
        "FollowUpPrompts",
        "关联追问",
        "逐级浏览发布助手的常见问题，保留问答路径并支持退回上一步。"
      ],
      [
        "LibraryPrompts",
        "提示词库",
        "搜索和筛选提示词，选择模板后调整文本，再加入本地任务清单。"
      ]
    ]
  },
  "PromptTemplate": {
    "intro": "将业务字段嵌入提示词。编辑模板时自动识别 {{变量名}}，同名变量只填写一次。补齐内容后可复制，或交给输入框和业务流程。所有内容以纯文本处理，组件本身不会发起模型请求。",
    "props": [
      [
        "template / defaultTemplate",
        "string",
        "受控模板或初始模板。双花括号内可用中文、英文、数字和下划线，名称中也可包含空格、点和短横线。每个名称不超过 48 个字符，最多 32 个不同变量。"
      ],
      [
        "onTemplateChange",
        "(template: string) => void",
        "模板编辑时回传原文。受控模式请同步更新 template。"
      ],
      [
        "values / defaultValues",
        "Record<string, string>",
        "受控变量表或初始值。按名称读取，输入内容中的双花括号不会被再次替换。"
      ],
      [
        "onValuesChange",
        "(values: Record<string, string>) => void",
        "任意变量变化时返回完整变量表。切换记录时可传入新值，非受控模式可用记录 ID 作为 key。"
      ],
      [
        "onApply",
        "(text: string, values: Record<string, string>) => void",
        "提供时显示应用按钮。通过校验后返回完整提示词与本次模板实际使用的字段。调用方决定如何保存或发送。"
      ],
      [
        "applyLabel",
        "string",
        "默认显示「应用提示词」。可改为「填入草稿」等下一步操作。"
      ],
      [
        "readOnly / disabled",
        "boolean",
        "readOnly 锁定模板原文，变量仍可填写。disabled 禁用编辑、复制与应用。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "模板标题与可访问名称、样式类、内联样式。"
      ]
    ],
    "cases": [
      [
        "ServicePrompt",
        "客户回访",
        "把客户、产品和期限带入回访模板。核对预览，应用后在消息输入框继续修改。"
      ],
      [
        "IncidentPrompt",
        "工单交接",
        "选择一条工单自动填写上下文。锁定模板，补充处理建议并将结果加入交接清单。"
      ],
      [
        "PromptComposer",
        "模板编辑",
        "插入新变量、试写内容、查看缺失校验。修改模板后保留已填值，随时恢复初稿。"
      ]
    ]
  },
  "ModelPicker": {
    "intro": "从业务提供的模型目录中选择可用模型。支持按提供方分组、能力搜索和参数对比。搜索框按 ↓ 定位首个可选项，方向键移动焦点，Enter 或空格确认。选择后仅回传模型 ID，凭据和调用逻辑由服务端管理。",
    "props": [
      [
        "items",
        "readonly ModelOption[]",
        "传入模型列表。每项包含唯一 id 与显示名称 name，可选 provider 用于分组，description 用于补充说明。不要传递密钥。"
      ],
      [
        "items[].contextTokens",
        "number",
        "传入非负整数作为上下文长度，优先于 context，列表与对比表以 tokens 展示。"
      ],
      [
        "filterable",
        "boolean",
        "默认关闭。启用后勾选一项或多项能力，按交集查看，开启仅可用后排除繁忙、离线与禁用项。"
      ],
      [
        "items[].capabilities / context / price",
        "readonly string[] / string / string",
        "能力标签、上下文长度及费用说明。对比表会显示这些信息，费用单位由数据提供方填写。"
      ],
      [
        "items[].status",
        "'available' | 'busy' | 'offline'",
        "默认可用。繁忙或离线时展示原因并禁止选择。"
      ],
      [
        "items[].disabled",
        "boolean",
        "单独禁用某个选项，适用于权限限制或任务能力不匹配。"
      ],
      [
        "selectedId / defaultSelectedId",
        "string",
        "受控或初始选中的模型 ID。搜索过滤不改变原有选择。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "用鼠标或键盘确认模型时触发。受控模式请同步更新 selectedId。"
      ],
      [
        "searchable / compare",
        "boolean",
        "搜索和对比默认开启。搜索支持空格分隔的多个关键词，Esc 清空搜索。首次展示 8 项，可继续加载。"
      ],
      [
        "disabled",
        "boolean",
        "禁用选择、搜索与切换视图，保留当前选中状态。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "可访问名称、样式类和内联样式。"
      ]
    ],
    "cases": [
      [
        "ModelDirectory",
        "模型目录",
        "从多个提供方中搜索模型，切换对比视图核对费用与上下文。示例使用虚构的目录数据。"
      ],
      [
        "ModelRouting",
        "按任务推荐",
        "在文字、图片和文档任务间切换，按能力及服务状态限制可用模型，确认后更新任务配置。"
      ],
      [
        "ModelCapacity",
        "能力组合与服务状态",
        "按多项能力和可用状态叠加筛选。比较上下文长度与单价，选中型号后查看任务余量。"
      ],
      [
        "ModelPlayground",
        "组装请求",
        "选择模型并填写提示词。预览即将提交的请求体，切换配置后重新核对。"
      ]
    ]
  },
  "ContextPicker": {
    "intro": "搜索并选择要附加到请求的资料。选择和预览独立触发，组件只返回资料 ID。可与 Sender 组合提交消息，或与 TokenUsage 共享用量和额度。资料内容与授权范围由你的应用决定。",
    "props": [
      [
        "items",
        "readonly ContextItem[]",
        "每项提供唯一 id 和 title，可带 description、group、tokens、disabled。禁用的条目不能新增或预览，已选条目可以移除。"
      ],
      [
        "selectedIds / defaultSelectedIds",
        "readonly string[]",
        "受控选中值或非受控初值。按选择顺序去重，与当前 items 取交集。搜索不改变选中值。"
      ],
      [
        "onChange",
        "(ids: string[]) => void",
        "增选、移除、清空时回传完整 ID 列表。受控模式需同步更新 selectedIds。"
      ],
      [
        "items[].source / sourceName",
        "'file' | 'web' | 'database' | 'selection' / string",
        "按文件、网页、数据库或表格选中记录筛选，sourceName 提供具体来源。应用仅传入已授权的条目，切换来源仍保留其他选择。"
      ],
      [
        "onPreview",
        "(id: string) => void",
        "提供后显示预览按钮。点击只返回该资料的 ID，可联动详情抽屉。"
      ],
      [
        "max / maxTokens",
        "number",
        "分别限制数量和 tokens 总额，默认不限制。设置额度后，未提供有效 tokens 的资料不能新增。下调上限保留当前值，允许手动移除。"
      ],
      [
        "searchable",
        "boolean",
        "默认开启。从搜索框按 ↓ 进入列表。↑ ↓、Home 和 End 移动焦点，空格或 Enter 切换选择。Esc 清空搜索。"
      ],
      [
        "disabled",
        "boolean",
        "禁用搜索、选择、移除和预览。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "可访问名称、容器类名和样式。"
      ]
    ],
    "cases": [
      [
        "ContextOrigins",
        "跨来源选择",
        "从当前表格选择记录，与文件、网页和数据库条目一起附加。按来源切换并预览，取消勾选后同步移除引用。"
      ],
      [
        "KnowledgeContext",
        "资料选择与预览",
        "搜索标题、分组或摘要，预览原文后勾选两项。清空搜索、移除已选项或全部重选。"
      ],
      [
        "ContextComposer",
        "关联发送框",
        "受控选择参考资料，编辑问题后预览本地请求。恢复上一次草稿及其关联资料。"
      ],
      [
        "ContextBudget",
        "限制上下文用量",
        "将已选资料的 token 合计传给用量组件，切换窗口上限，查看不可选原因并调整组合。"
      ]
    ]
  },
  "StreamText": {
    "intro": "把已有内容或服务端累计返回的文本逐步显示出来，可独立放入回答、报告和文档预览。支持暂停、继续和跳过打字动画，兼容纯文本与安全 Markdown。接收数据与播放动画分开控制。",
    "props": [
      [
        "content",
        "string",
        "必填。每次传入累计全文。追加时保留播放位置，替换或清空时重置。切换会话或重新播放相同文本请更换 key。"
      ],
      [
        "format",
        "'text' | 'markdown'",
        "默认纯文本。Markdown 支持表格与 JS、TS、JSON、CSS 和 HTML 围栏代码高亮。用 $ 或 $$ 包围分数、根式、上下标等常见公式。未识别命令保留文本，禁用 HTML 注入和远程图片加载。"
      ],
      [
        "streaming",
        "boolean",
        "默认 false。等待更多分片时设为 true，末段到达后改回 false。组件不建立网络连接。"
      ],
      [
        "speed",
        "number",
        "每秒约显示的字符数，默认 32，上限 240。0 或减弱动态偏好下即时显示已收到的文字。"
      ],
      [
        "controls / disabled",
        "boolean",
        "controls 默认关闭，开启后显示播放状态与控制按钮。disabled 仅禁用控制按钮。"
      ],
      [
        "onRegenerate / regenerating",
        "(part: StreamPart) => void / boolean",
        "播放结束后选择一个空行分隔的段落，保留代码块和表格。回调提供 index、text、原文 UTF-16 起始 start 和不含末位的 end。宿主确认原文未变后替换该区间，处理中设置 regenerating 禁止重复提交。"
      ],
      [
        "paused / defaultPaused",
        "boolean",
        "受控暂停或初始暂停状态。暂停时内容可继续追加，恢复后继续显示。"
      ],
      [
        "onPausedChange",
        "(paused: boolean) => void",
        "点击暂停或继续时触发。受控时由应用更新 paused。"
      ],
      [
        "onSkip",
        "() => void",
        "点击跳过动画时触发，立即显示已收到的内容，后续追加也会直接显示。不会提前结束数据接收。"
      ],
      [
        "onFinish",
        "(text: string) => void",
        "当 streaming 为 false 且非空正文已显示完整后触发，返回累计全文。同一次播放中重复渲染不会重复触发。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "自定义区域名称、类名和样式。默认区域名称为「流式文本」。"
      ]
    ],
    "cases": [
      [
        "TypingStream",
        "打字效果",
        "切换速度，暂停或跳过后观察完成回调。使用新的 key 从头播放。"
      ],
      [
        "MarkdownStream",
        "报告渲染",
        "流式展示标题、强调、清单与代码。切换纯文本检查原文，外部图片保留为占位说明。"
      ],
      [
        "RichReportStream",
        "公式、代码和流式表格",
        "观察 Markdown 分段渲染，完成后选择要重新生成的段落。示例只替换选中的报告内容。"
      ],
      [
        "LiveStream",
        "增量接收",
        "模拟分段返回。暂停期间仍可接收后续片段，继续后从暂停处追上最新内容。"
      ]
    ]
  },
  "Think": {
    "intro": "展示应用提供的公开处理摘要，支持按任务状态计时、折叠和重试。在答案正文之前放置一个 Think，可让用户按需查看检索范围、当前进度和结果依据。组件只展示传入的文字。",
    "props": [
      [
        "summary / title",
        "string / string",
        "summary 必填，传入可向用户展示的纯文本。title 默认「思考摘要」。"
      ],
      [
        "status",
        "'pending' | 'running' | 'done' | 'error' | 'stopped'",
        "默认 done。状态变化同步更新文字和图标。"
      ],
      [
        "elapsed",
        "number",
        "可指定实际用时，单位为秒，显示一位小数以内。省略时从 running 开始计时，离开时停止，回到 pending 清零。"
      ],
      [
        "expanded / defaultExpanded",
        "boolean",
        "受控展开或初始展开，默认展开。用户折叠后更新摘要不会强制重新展开。"
      ],
      [
        "onExpandedChange",
        "(expanded: boolean) => void",
        "点击标题或使用键盘展开、折叠时触发。受控时由外部同步 expanded。"
      ],
      [
        "stages",
        "readonly ThinkStage[]",
        "每步传唯一 id、title、status，可提供公开的 summary 和用秒表示的 elapsed。未指定总状态时从各阶段推导。总耗时单独提供，避免叠加并行耗时。"
      ],
      [
        "onRetry",
        "() => void",
        "提供回调后，失败或停止时显示重试按钮。请求和后续状态由应用管理。"
      ],
      [
        "actions",
        "ReactNode",
        "在摘要下方追加操作，例如核对字段或打开引用。折叠时不可聚焦。"
      ],
      [
        "disabled",
        "boolean",
        "禁用标题切换和重试，外部传入的操作请独立设置禁用状态。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "自定义区域名称、类名和样式。区域名称默认取 title。"
      ]
    ],
    "cases": [
      [
        "SearchThink",
        "知识检索",
        "绑定当前引用和受控展开状态。切换来源时同步更新公开摘要和答复。"
      ],
      [
        "ProgressThink",
        "任务进度",
        "模拟分段进度，体验等待、运行、停止和完成。停止后可以重新计时。"
      ],
      [
        "MilestoneThink",
        "分阶段执行摘要",
        "逐步接收服务公开的阶段记录，检查每步耗时及已完成数，折叠后仍可查看总进度。"
      ],
      [
        "RetryThink",
        "异常恢复",
        "模拟读取失败，重试后展示可核对的结果。在摘要内加入后续操作。"
      ]
    ]
  },
  "AgentSteps": {
    "intro": "展示 AI 任务的公开执行事件。收到新事件时按步骤 ID 更新状态，点选步骤可联动画布、检索结果或错误修复操作。",
    "props": [
      [
        "items[].parallelGroup / dependsOn",
        "string / readonly string[]",
        "同一并行组显示分支标记。依赖填写步骤标识，点击可定位上游。等待中的步骤会标明未完成依赖。"
      ],
      [
        "items[].error / onRetry",
        "string / (id: string) => void",
        "显示失败原因。所有依赖完成后才可重试该步骤，由宿主更新状态。"
      ],
      [
        "disabled",
        "boolean",
        "禁用选择、定位和重试。"
      ],
      [
        "items",
        "readonly AgentStep[]",
        "按业务顺序传入事件。每项包含唯一的 id、标题 title 和状态 status，可补充 description 和 meta。"
      ],
      [
        "items[].status",
        "'pending' | 'running' | 'done' | 'error'",
        "待执行、执行中、已完成和执行失败。仅显示应用提供的公开进度。"
      ],
      [
        "items[].meta",
        "string",
        "状态下方的补充信息，可显示耗时或处理量。"
      ],
      [
        "selectedId / onSelect",
        "string / (id: string) => void",
        "提供回调后可用鼠标或键盘选择步骤。指定 selectedId 时由调用方控制选中项。"
      ],
      [
        "compact",
        "boolean",
        "收起描述与补充信息，适用于侧栏和对话消息。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "执行列表名称、样式类和内联样式。"
      ]
    ],
    "cases": [
      [
        "AssemblyTrace",
        "组装回放",
        "播放或暂停四步组装，点选步骤查看当时的界面并继续播放。"
      ],
      [
        "SearchTrace",
        "资料检索",
        "在本地帮助文档中检索，点选步骤检查关键词、命中文档和引用。"
      ],
      [
        "ParallelTrace",
        "并行任务与依赖",
        "定位失败的检索分支，单独重试并接收执行结果。所有依赖完成后进入合并阶段。"
      ],
      [
        "RecoveryTrace",
        "失败恢复",
        "检查缺失的字段映射，修复后从失败步骤继续，保留已处理的数据。"
      ]
    ]
  },
  "ToolCall": {
    "intro": "在执行工具前展示操作范围和参数，由用户确认或拒绝。应用负责权限校验、执行和更新状态，组件只触发对应事件。仅传入可公开的参数和结果。",
    "props": [
      [
        "name / description",
        "string / string",
        "工具名称和操作说明。建议写明执行的影响范围。"
      ],
      [
        "status",
        "'confirm' | 'running' | 'done' | 'error' | 'rejected'",
        "受控状态，分别对应待确认、执行中、已完成、执行失败和已拒绝。"
      ],
      [
        "params",
        "Record<string, unknown>",
        "可折叠的参数预览。嵌套对象显示 JSON，密钥和敏感字段应在传入前移除。"
      ],
      [
        "result",
        "string | Record<string,unknown> | readonly unknown[]",
        "文本显示为进度或提示，结构化数据支持折叠及 JSON 预览。只提供允许公开的数据。"
      ],
      [
        "onParamsChange",
        "(params: Record<string,unknown>) => string | void",
        "待确认时允许修改 JSON 对象。宿主检查字段和值，返回错误提示或更新 params。保存本身不触发授权。"
      ],
      [
        "risk",
        "string",
        "展示操作风险。单次确认需再次点击确认风险，参数变化会重置确认。"
      ],
      [
        "batch / onAuthorize",
        "readonly ToolAuthorization[] / (ids: string[]) => string | void",
        "每项含唯一 id 和 name，可传 params 与 risk。待确认状态下先选择，再核对并提交授权范围，返回文字可阻止确认。批量模式替换单项确认。"
      ],
      [
        "onConfirm / onReject",
        "() => void",
        "待确认时分别触发执行请求和拒绝请求。仅显示提供了回调的操作。"
      ],
      [
        "onCancel / onRetry",
        "() => void",
        "执行时请求停止，失败后请求重试。实际取消操作由调用方完成。"
      ],
      [
        "defaultExpanded / confirmLabel",
        "boolean / string",
        "参数默认展开，确认按钮默认显示「确认执行」。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作按钮，保留参数查看。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "工具区域的名称、样式类和内联样式。"
      ]
    ],
    "cases": [
      [
        "ScheduleTool",
        "日程确认",
        "选择时段并核对会议参数，确认后加入示例日程，也可以拒绝或停止。"
      ],
      [
        "ExportTool",
        "导出授权",
        "选择导出范围，审核字段和记录数。确认后才在本机创建并下载 CSV 文件。"
      ],
      [
        "AuthorizeTools",
        "参数编辑与批量授权",
        "修改 JSON 数量并保存。核对风险，选择允许的工具，再次确认后预览结构化结果。"
      ],
      [
        "ReportTool",
        "失败重试",
        "试算处理时长，检查无效记录。选择跳过问题记录再重试，核对统计口径。"
      ]
    ]
  },
  "TokenUsage": {
    "intro": "展示模型服务返回的 token 用量、额度与费用。接收累计数值，可随流式响应更新。未提供上限时展示用量构成。点击标题查看分项与阈值。计数和计费由应用提供。",
    "props": [
      [
        "used",
        "number",
        "已用总量。省略时采用输入与输出之和。总量超过分项合计时，差额归入「其他」。若传入总量偏小，使用分项合计并在明细中提示。"
      ],
      [
        "cachedInput / live",
        "number / boolean",
        "缓存命中的 token 属于 input，避免重复累计。传入 live 标记流式更新，随响应传入最新累计用量。"
      ],
      [
        "rates",
        "{ input: number; cachedInput: number; output: number }",
        "分别传入未命中输入、缓存命中和输出每百万 token 的单价。按用量估算分项，未传缓存量视为零。总费用优先使用 cost。"
      ],
      [
        "budget",
        "number",
        "同币种的费用上限。按 warningAt 提醒，达到额度和超额分别提示。"
      ],
      [
        "input / output",
        "number",
        "输入、输出的累计 token 数，传入非负整数。省略的分项不显示。"
      ],
      [
        "limit",
        "number",
        "可用总额。超过上限后仍展示实际用量。未提供时按已用总量展示构成，传 0 表示无可用额度。"
      ],
      [
        "warningAt",
        "number",
        "接近上限的提醒比例，范围 0 至 1，默认 0.8。达到上限和超额会分别提示。"
      ],
      [
        "cost / currency",
        "number / string",
        "传入非负费用时展示，币种默认 CNY，可改为 USD 等货币代码。"
      ],
      [
        "expanded / defaultExpanded",
        "boolean",
        "受控展开状态或非受控初值，默认收起。"
      ],
      [
        "onExpandedChange",
        "(expanded: boolean) => void",
        "点击标题时回传新的展开状态。"
      ],
      [
        "onAction / actionLabel",
        "() => void / string",
        "提供回调后显示操作按钮。默认文案「查看记录」，可用于定位明细或切换模型。"
      ],
      [
        "disabled",
        "boolean",
        "禁用展开及操作按钮。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "标题兼可访问名称、容器类名和样式。"
      ]
    ],
    "cases": [
      [
        "UsageCache",
        "实时费用与缓存命中",
        "按累计用量模拟三次更新。切换缓存命中量，检查费用、预算提醒和服务端账单的优先级。"
      ],
      [
        "ModelBudget",
        "模型窗口与预警",
        "切换模型，观察正常、接近上限和超额三种状态。通过底部操作切换更大的上下文窗口。"
      ],
      [
        "UsageBreakdown",
        "调用费用明细",
        "按请求切换输入、输出、缓存用量与费用，使用外部按钮控制详情展开。"
      ],
      [
        "StreamingUsage",
        "流式响应回放",
        "播放本地模拟的响应事件，按累计用量更新分段比例。支持暂停、继续、重置和重新播放。"
      ]
    ]
  },
  "InlineAssistant": {
    "intro": "让用户在编辑器内选择一段文字，预览修改后再替换。可接入自定义生成服务，也可只将选区传给其他组件。",
    "props": [
      [
        "value / defaultValue / onChange",
        "string / string / (text) => void",
        "受控内容、初始内容及编辑回调。确认应用建议后发出完整文本。"
      ],
      [
        "context / actions",
        "string / PromptItem[]",
        "上下文标题和操作。每项含 id、label，可选 description、disabled 和 icon。默认有 summarize 和 rewrite 两项。"
      ],
      [
        "onSelectionChange / onAction",
        "(range) / (id, selected, range)",
        "选区以 UTF-16 偏移量 start、end 标记，不含 end。Ctrl 或 ⌘ + Enter 执行首个可用操作。"
      ],
      [
        "onTransform",
        "(id, selected, range, signal) => string | Promise<string>",
        "返回替换片段。切换上下文、重新编辑或取消后 signal 中止，过期结果将丢弃。示例使用本地处理函数。"
      ],
      [
        "onAccept",
        "(next, range) => void",
        "传入替换后的完整文本及原选区。只读时交由外部处理，不更改原文。"
      ],
      [
        "readOnly / disabled / busy",
        "boolean",
        "只读仍能提取文本，禁用或外部处理中暂停操作。"
      ]
    ],
    "cases": [
      [
        "InlineRewrite",
        "精简与分段",
        "选中一段文字再执行操作。未选中时处理全文，确认替换后可撤销。"
      ],
      [
        "InlineSelection",
        "只读材料摘录",
        "同一选区可以作为事实或需求加入笔记，保留原文不变。"
      ],
      [
        "InlineAudit",
        "异步检查与取消",
        "本地模拟邮箱隐藏。生成中可以输入新内容或按 Esc 取消，未命中时显示重试提示。"
      ]
    ]
  },
  "AiSuggestion": {
    "intro": "把候选内容作为浅色续写显示在光标之后。用户可继续输入，也可用 Tab 或按钮采纳。输入法组词时暂停建议。",
    "props": [
      [
        "value / defaultValue / onChange",
        "string / string / (text) => void",
        "受控内容、初始内容和完整输入值。"
      ],
      [
        "suggestions",
        "string[]",
        "传入包含当前输入前缀的完整候选。自动去重，光标在末尾时显示后缀。"
      ],
      [
        "onRequest / debounce",
        "(text, signal) => Promise<string[]> / number",
        "异步请求优先于静态候选。默认防抖 300 毫秒，可用 signal 取消上次请求。"
      ],
      [
        "onAccept / onDismiss",
        "(text) => void / () => void",
        "采纳完整文本或忽略当前建议。Shift + Tab 保留正常焦点导航。"
      ],
      [
        "maxLength / placeholder",
        "number / string",
        "限制输入并过滤过长候选，没有续写时显示占位符。"
      ],
      [
        "readOnly / disabled / busy",
        "boolean",
        "只读、禁用或处理中暂停补全。"
      ]
    ],
    "cases": [
      [
        "SuggestionReply",
        "回复补全",
        "预览、采纳并模拟发送回复，检验长度限制和受控输入。"
      ],
      [
        "SuggestionCycle",
        "切换与忽略",
        "Alt + ↑ 或 ↓ 切换候选，Esc 忽略当前建议。也可使用触控按钮。"
      ],
      [
        "SuggestionAsync",
        "异步候选与重试",
        "本地模拟请求、防抖和过期取消。输入「重试」体验一次失败与恢复。"
      ]
    ]
  },
  "Clarification": {
    "intro": "在执行前追问缺失条件。单选、多选和自由补充可以组合，确认后一次性把结构化答案交给下一步。",
    "props": [
      [
        "question / options",
        "string / PromptItem[]",
        "问题及候选。每项需有唯一 id 和 label，可选 description、icon 及 disabled。"
      ],
      [
        "multiple / max",
        "boolean / number",
        "默认单选。多选可限制最多选择数量，达到上限时仍可取消选中。"
      ],
      [
        "value / defaultValue / onChange",
        "string[] / string[] / (ids) => void",
        "单选和多选都用 id 数组。提交时忽略已失效或禁用的项。"
      ],
      [
        "allowCustom / customValue / defaultCustom / onCustomChange",
        "boolean / string / string / (text) => void",
        "允许补充说明，支持受控或初始内容。空白不构成答案。"
      ],
      [
        "submitLabel / onSubmit",
        "string / (ids, custom) => void",
        "确认文案和提交回调。说明会去掉两端空白，可用 Ctrl 或 ⌘ + Enter 提交。"
      ],
      [
        "disabled / busy",
        "boolean",
        "暂停编辑与提交，busy 显示提交进度。"
      ]
    ],
    "cases": [
      [
        "ClarifyScope",
        "确定分析范围",
        "切换单选项，确认后刷新对应示例指标。未归档数据不可选。"
      ],
      [
        "ClarifyColumns",
        "有上限的字段多选",
        "最多选三项，达到限制后取消一项即可改选。按选择顺序预览客户字段。"
      ],
      [
        "ClarifyCustom",
        "自由补充",
        "可以选择语气并附加要求，也可以跳过预设选项直接输入。"
      ]
    ]
  },
  "AiCommand": {
    "intro": "给当前页面或选中记录配置可检索指令。支持键盘执行、敏感操作二次确认和自定义任务提交。",
    "props": [
      [
        "items",
        "AiCommandItem[]",
        "每项需有 id、label，可配置 icon、group、keywords、description、disabled 和 confirm。关键词以空格分隔。"
      ],
      [
        "context",
        "string",
        "当前上下文。更改时清除待确认操作。"
      ],
      [
        "value / defaultValue / onChange",
        "string / string / (text) => void",
        "受控搜索、默认搜索和输入回调。Esc 先取消待确认操作，再清空搜索。"
      ],
      [
        "onExecute",
        "(id, query) => void",
        "执行指令。confirm 为真时必须点击确认或聚焦确认按钮后按 Enter，重复按搜索框回车不会执行。"
      ],
      [
        "onSubmit",
        "(query) => void",
        "发送非空自由指令。点击发送、按 Ctrl 或 ⌘ + Enter，或无匹配项时按 Enter。"
      ],
      [
        "busy / disabled / placeholder",
        "boolean / boolean / string",
        "外部处理中、禁用状态和输入占位文本。"
      ]
    ],
    "cases": [
      [
        "AiCommandSearch",
        "搜索并执行指令",
        "搜索关键词、分组或指令说明，用方向键选择，按 Enter 查看计算结果。"
      ],
      [
        "AiCommandBatch",
        "批量操作与确认",
        "勾选资料后请求归档。上下文变化时取消原确认，防止误操作。"
      ],
      [
        "AiCommandCustom",
        "输入自定义指令",
        "支持快捷指令和自由输入，两种操作均可向本地队列添加任务。"
      ]
    ]
  },
  "ChangeSet": {
    "intro": "把模型建议与当前业务值逐项对照，展开查看依据，定位源记录，确认后按批次采纳、拒绝或撤销。冲突项自动锁定。",
    "props": [
      [
        "items",
        "readonly ChangeItem[]",
        "每项传唯一 id、记录名称 label、字段 field、原值 before、建议 after，可选 reason。值按字符串比较，建议版本变化时更新 id。"
      ],
      [
        "items[].current",
        "string",
        "传回实时业务值。与基准不同会锁定，已与建议相同时无需重复写入。省略则在组件内跟踪采纳结果。"
      ],
      [
        "onApply",
        "(items, mode) => void | string | Promise<void | string>",
        "mode 为 apply 或 undo。宿主需复核并原子写入，撤销应写回 before。返回非空错误提示或抛错保留待确认项。省略时不可写入。"
      ],
      [
        "onReject / onSelect",
        "(ids: string[]) => void / (id: string) => void",
        "确认拒绝后接收建议 ID 列表。定位记录时接收单个 ID。切换业务批次可使用新 key 重建审阅状态。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用交互，或自定义面板标题和无障碍名称。"
      ]
    ],
    "cases": [
      [
        "ChangePricing",
        "续订价格审核",
        "选择多项调整，展开依据、定位方案，核对价格并试试逐项或整批撤销。"
      ],
      [
        "ChangeConflict",
        "远端更新与冲突",
        "核对库存线后切换基准。在二次确认期间模拟远端更新，观察过期修改如何被拦截。"
      ],
      [
        "ChangeReview",
        "跨页选择与业务校验",
        "排班确认前提交会被业务规则阻止。勾选后重试，或跨页排除无需调整的提醒。"
      ]
    ]
  },
  "GenerativeView": {
    "intro": "把声明式配置渲染成可交互的数据视图。指标和明细跟随分组筛选，选中原表记录后，可用表单或动作按钮提交给宿主。",
    "props": [
      [
        "data",
        "Dataset",
        "包含 columns、rows 和 numericColumns。仅传入允许展示的列，表格列裁剪不替代权限控制。"
      ],
      [
        "blocks",
        "readonly ViewBlock[]",
        "最多 12 个区块。指定 type 和 title，可选唯一 id。省略时按首个数值、分类字段和明细自动构建。未知属性、类型及字段会被拒绝。"
      ],
      [
        "metric / chart",
        "field?: string, value?: string",
        "metric 汇总 value 或 field，均未提供则计数。chart 按 field 分组，按 value 求和，省略 value 时展示数量。"
      ],
      [
        "table / form / action",
        "columns?: readonly string[]",
        "表格与动作默认使用全部可用列。表单需指定 1 至 12 个编辑列，保存前校验数值类型。动作只传入已保存的值。"
      ],
      [
        "selected / onSelect",
        "number / (index: number) => void",
        "使用原始行的零基索引。选中表格行会重载表单。未配置 onGroupChange 时，点击分组也会触发首行选择。"
      ],
      [
        "groupFilter / onGroupChange",
        "{ field: string, key: string } | null / (group) => void",
        "传入分组字段和原始值以同步外部筛选，null 清除，省略则由组件维护。提供回调后，点击图表或清除分组仅触发 onGroupChange，表格选行仍触发 onSelect。"
      ],
      [
        "onAction",
        "({id, index, values}) => void | string | Promise<void | string>",
        "按区块 id 分派，values 为字段名到字符串的映射。宿主负责校验权限和更新 data。返回非空错误提示阻止完成，省略回调时禁用提交。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用交互，或自定义视图标题和无障碍名称。"
      ]
    ],
    "cases": [
      [
        "GeneratedSales",
        "图表联动回款明细",
        "点击区域查看本组回款和客户数，再点一次取消。使用记录序号定位客户。"
      ],
      [
        "GeneratedTriage",
        "工单调整与派发",
        "选择一条工单，编辑负责人和工时。保存后派单，测试非法数值、业务校验和重复派发。"
      ],
      [
        "GeneratedSurvey",
        "自动布局与配置校验",
        "省略区块配置会从表头推断布局。切换未知列和空数据，查看错误和恢复行为。"
      ]
    ]
  },
  "Artifact": {
    "intro": "在同一面板浏览、复制、下载和恢复生成物，支持 Markdown 预览、JSON 格式化、代码和纯文本。版本数据由业务页面持有。",
    "props": [
      [
        "versions",
        "readonly ArtifactVersion[]",
        "从旧到新排列，每项有唯一 id、标题 title、原文 content，可补充 note。默认显示末版。"
      ],
      [
        "versions[].format",
        "text | markdown | json | code",
        "默认 text。Markdown 安全渲染，JSON 解析失败回退为原文。代码仅作文本展示。"
      ],
      [
        "selectedId / onSelect",
        "string / (id: string) => void",
        "受控展示与版本切换事件。切换时取消未确认的恢复操作。"
      ],
      [
        "streaming",
        "boolean",
        "标记末版仍在生成。此时禁止恢复，并暂停末版的复制与下载。"
      ],
      [
        "onDownload",
        "(version: ArtifactVersion) => void",
        "触发本地原文下载后通知。按格式保存为 .md、.json 或 .txt。"
      ],
      [
        "onRestore",
        "(version) => void | string | Promise<void | string>",
        "确认后由宿主决定如何恢复。返回非空提示或抛错中止。未配置则隐藏恢复按钮。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用交互，或自定义面板标题和无障碍名称。"
      ]
    ],
    "cases": [
      [
        "ArtifactNotes",
        "方案快照与恢复",
        "在 Markdown 预览和原文间切换。恢复历史方案时保留已有记录，新增一个版本。"
      ],
      [
        "ArtifactConfig",
        "JSON 配置检查",
        "对照原文与格式化结果，下载选中版本，检查错误 JSON 如何阻止恢复。"
      ],
      [
        "ArtifactStream",
        "分段生成与暂停",
        "模拟分段写入任务清单。试试暂停和继续，等待生成结束再复制或下载。"
      ]
    ]
  },
  "AgentCursor": {
    "intro": "将智能光标放进业务界面，用锚点演示选择、拖放、字段绑定和联动连线。光标沿用 AI 组装画布的运动轨迹，用户可随时操作原控件。",
    "props": [
      [
        "children / data-cursor-anchor",
        "ReactNode / string",
        "用默认插槽或子节点提供业务内容。给真实元素设置当前容器内唯一的 data-cursor-anchor，按原文匹配，支持异步挂载和替换。"
      ],
      [
        "step",
        "AgentCursorStep | null",
        "指定 stage、label 和 target。切换动作或锚点会从上次位置出发。置空可撤销演示并清除标记。"
      ],
      [
        "step.stage",
        "'choose' | 'layout' | 'bind' | 'link'",
        "依次对应点击、拖放、绑定和连线。光标仅演示意图，不触发控件点击、提交或焦点转移。"
      ],
      [
        "step.source / step.target",
        "string / string",
        "target 为落点。拖放、绑定可指定起点 source，连线需要两个独立锚点。缺少指定锚点时等待挂载。"
      ],
      [
        "step.label / step.span",
        "string / 6 | 12",
        "label 作为动作说明并提供给读屏软件。布局时可通过 span 标注占用的列数。"
      ],
      [
        "paused / speed",
        "boolean / number",
        "暂停后原地继续，调速不重新开始。默认 1 倍速，范围 0.25 至 4 倍。"
      ],
      [
        "duration / replayKey",
        "number / string | number",
        "单步默认 1600 毫秒。设为 0 或启用减弱动效时保留静态标记。改变 replayKey 可重新播放相同动作。"
      ],
      [
        "onFinish",
        "(step: AgentCursorStep) => void",
        "落位后触发一次，可据此更新数据或进入下一步。取消和替换未完成的动作不会触发回调。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "设置区域名称和布局样式。保留容器的相对定位，让坐标跟随内容自适应。"
      ]
    ],
    "cases": [
      [
        "CursorSelection",
        "定位超时工单",
        "按等待时长定位真实记录。移动途中点击其他工单即可接管，取消尚未完成的定位。"
      ],
      [
        "CursorLayout",
        "把图表拖到栅格",
        "选择半宽或整行，在拖动途中暂停、继续或清空。落位后按每日报表数据绘制柱状图。"
      ],
      [
        "CursorLink",
        "从筛选字段到统计卡",
        "切换团队，先绑定字段，再沿连线更新工时合计。支持中途切换倍速、重新演示。"
      ]
    ]
  },
  "AgentPlan": {
    "intro": "按真实任务拆解计划，查看负责人、执行说明与整体进度。选中任务后可申请切换状态，确认并通过业务校验后由宿主写回。",
    "props": [
      [
        "items",
        "readonly AgentPlanItem[]",
        "每个任务需要唯一非空 id、标题 title、真实状态 status，可选 owner 和 description。进度按已完成项占总数计算。"
      ],
      [
        "activeId / onSelect",
        "string / (id: string) => void",
        "按 id 受控定位并跟随翻页。省略 activeId 默认优先展示进行中任务，可在面板内切换。"
      ],
      [
        "onStatusChange",
        "(id: string, status: string) => void | string | Promise<void | string>",
        "省略时只读。二次确认后请求更新为待处理、进行中、已暂停或已完成。宿主负责校验权限、版本和持久化并回传最新 items。返回非空错误或抛错保留重试入口。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用任务选择、翻页、提交，或设置标题与无障碍名称。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "附加容器样式。窄容器自动折行，跟随系统的减弱动效设置。"
      ]
    ],
    "cases": [
      [
        "PlanLaunch",
        "从大纲到发布",
        "选择任务，尝试开始、暂停、恢复、完成与重新打开。确认后进度环和记录状态同步更新。"
      ],
      [
        "PlanApproval",
        "核准、重试和远端更新",
        "先直接继续任务并确认，查看校验信息。勾选核准后重试。待确认期间改变远端状态，原确认自动失效。"
      ],
      [
        "PlanHistory",
        "跨页定位与只读计划",
        "从外部定位第六条记录，也可手动翻页查看说明。清空后恢复记录，检查空状态与选择同步。"
      ]
    ]
  },
  "AgentTeam": {
    "intro": "按智能体汇总分工，比较未完成任务和正在执行的任务，按成员缩小范围并选中具体记录。可与任务计划共用数据源。",
    "props": [
      [
        "items",
        "readonly AgentTeamItem[]",
        "每条任务传唯一 id、智能体名 name、任务标题 task、真实状态 status。同名智能体合并统计，空名称归入未分配。负载统计基于全部传入的记录。"
      ],
      [
        "filter / onFilter",
        "string / (name: string) => void",
        "传名称受控筛选，空字符串表示全部。省略 filter 时由面板维护，仍会向宿主通知筛选事件。成员进度条表示完成比例。"
      ],
      [
        "activeId / onSelect",
        "string / (id: string) => void",
        "按任务 id 选中并跟随分页。可与计划或主表共享，切换受控筛选时由宿主决定是否定位组内首条。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "锁定筛选、选择及翻页操作，或设置标题与无障碍名称。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "附加容器样式，成员分栏随可用宽度变化。"
      ]
    ],
    "cases": [
      [
        "TeamDispatch",
        "文档协同与条件筛选",
        "点击智能体查看分工，选择不同文档更新外部编号。再次点击该成员或清除筛选回到全部任务。"
      ],
      [
        "TeamRoster",
        "成员与任务计划联动",
        "选择成员后计划同步缩小范围，在任一面板定位任务。确认完成后，两侧进度与成员负载同时更新。"
      ],
      [
        "TeamQueue",
        "跨页跟随与锁定",
        "在七个智能体中定位暂停任务，成员分页与任务分页同时跟随。尝试锁定面板，再恢复交互。"
      ]
    ]
  },
  "AgentTrace": {
    "intro": "按调用记录对比每次执行的耗时与结果。点选任意调用查看详情，或直接定位最慢的一次。适合排查工具超时和重试。",
    "props": [
      [
        "items",
        "readonly AgentTraceItem[]",
        "按调用顺序提供记录。id 为唯一字符串，title 为调用名称。选填 agent、status、detail 与以毫秒计的 duration。"
      ],
      [
        "activeId / defaultActiveId",
        "string",
        "受控或初始选中的调用。受控标识不在结果中时，不会自动选中其他记录。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "切换调用、翻页或定位最慢调用时触发。受控模式由外部同步 activeId。"
      ],
      [
        "onLocate",
        "(id: string) => void",
        "传入后在详情中显示定位按钮，用于打开原始记录。"
      ],
      [
        "emptyText / disabled",
        "string / boolean",
        "自定义空状态提示，或暂时禁止选中与定位。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "面板标题与可访问名称、类名及根节点样式。"
      ]
    ],
    "cases": [
      [
        "TraceLatency",
        "耗时与定位",
        "读取一次选址任务的工具调用，比较条形长度。点击最慢调用，再定位到关联记录。"
      ],
      [
        "TraceRetry",
        "失败与重试",
        "从失败的调用定位到异常详情，模拟重试并追踪追加的新记录，保留最初的失败日志。"
      ],
      [
        "TraceScope",
        "范围与空状态",
        "按状态切换调用范围，检查未计时、零耗时与空结果。上一条和下一条可以跨页浏览。"
      ]
    ]
  },
  "HumanHandoff": {
    "intro": "在 AI 处理和人工接管之间交接任务。填写原因并确认后提交状态变更，交回 AI 也需确认。任务状态和执行权限由业务端管理。",
    "props": [
      [
        "title / owner",
        "string / string",
        "任务标题与接管人名称，二者均为必填。"
      ],
      [
        "agent",
        "string",
        "任务所属的智能体名称，默认显示 AI 助手。"
      ],
      [
        "taskId",
        "string",
        "同一面板展示多条记录时传入唯一标识，切换记录会清除尚未确认的申请。"
      ],
      [
        "status",
        "string",
        "默认待处理。待处理、进行中可接管，已接管可交回 AI。已完成和其他状态仅展示。"
      ],
      [
        "onChange",
        "(nextStatus: string, reason: string) => void | Promise<void>",
        "确认后提交已接管或进行中及去除首尾空白的说明。由业务端更新 status。拒绝 Promise 后可重试，未传回调时只读。"
      ],
      [
        "reasonRequired / disabled",
        "boolean / boolean",
        "默认要求填写说明，最多 200 字。禁用时无法提交。取消或按 Esc 可放弃未提交的交接。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "面板标题与可访问名称、类名及根节点样式。"
      ]
    ],
    "cases": [
      [
        "HandoffDesk",
        "双向交接",
        "在客服工单中发起接管，填写原因后确认。交回 AI 时记录后续安排，查看两次交接的历史。"
      ],
      [
        "HandoffRetry",
        "提交与重试",
        "模拟第一次提交遇到网络异常，保留说明并允许重试。等待响应时防止重复提交。"
      ],
      [
        "HandoffPermission",
        "权限与切换",
        "在编辑、只读及已完成任务间切换，检查交接申请是否被清空，防止跨任务误提交。"
      ]
    ]
  },
  "KnowledgeSearch": {
    "intro": "按标题、正文与分类检索已授权的资料。键盘定位记录，按相关性排序，将所有命中项作为筛选范围传给其他组件。",
    "props": [
      [
        "items",
        "readonly KnowledgeItem[]",
        "每条传唯一非空 id、标题 title、正文 content，可选分类 category，均为字符串。仅检索传入数据，不调用外部服务。空格分词，全部词都要命中，忽略大小写。"
      ],
      [
        "activeId / onSelect",
        "string / (id: string) => void",
        "选中结果后传回原始 id，提供 activeId 时由父组件控制选中项。输入框支持方向键、PageUp、PageDown、Enter 与 Esc。"
      ],
      [
        "defaultQuery / onQueryChange",
        "string / (query: string) => void",
        "初始检索词与输入变化事件。优先按标题、分类、正文加权排序，同分保留原始顺序。"
      ],
      [
        "filter / onFilter",
        "string / (query: string, ids: string[]) => void",
        "提供 onFilter 后显示应用筛选。提交全部匹配项的 id，清除时传空串和空数组。filter 是外部已应用的检索词，清除时设为空串。输入时只更新当前面板。"
      ],
      [
        "pageSize",
        "number",
        "每页默认 4 条，允许 1 至 12 条。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用交互，或自定义面板标题与输入框名称。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "自定义容器类名与样式。"
      ]
    ],
    "cases": [
      [
        "KnowledgeDesk",
        "检索客服手册",
        "输入「改签 时间」，用方向键和回车选中资料。切换相关优先与原始顺序，对照底部的答复依据。"
      ],
      [
        "KnowledgeScope",
        "跨页筛选工单",
        "输入「配送」，点击应用筛选。跨页命中项一起进入待处理列表，清除筛选可恢复全部记录。"
      ],
      [
        "KnowledgeLibrary",
        "检索与原文联动",
        "切换知识库或选择同名资料，检查下方引用定位。再试试无匹配、空资料库和锁定状态。"
      ]
    ]
  },
  "Citation": {
    "intro": "核对引文是否逐字出现在来源正文中，在原文片段与全文之间切换，逐处查看重复引用，版本不符时保留原文供核对。",
    "props": [
      [
        "title / content",
        "string / string",
        "来源标题与纯文本正文。换行保留，正文中出现的标签按普通文字显示。"
      ],
      [
        "quote",
        "string",
        "待核验的引文。区分大小写、空格和换行，支持重叠的重复片段。空白或未命中时不标记、不允许打开来源详情。"
      ],
      [
        "onLocate",
        "(offset: number, index: number) => void",
        "点击上一处或下一处后回传引文起点的 UTF-16 偏移与匹配序号，均从 0 开始。"
      ],
      [
        "onOpen",
        "() => void",
        "存在精确匹配且提供回调时显示来源详情，由宿主决定打开何种详情页。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用切换、展开和来源详情，或自定义面板无障碍名称。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "自定义容器类名与样式。"
      ]
    ],
    "cases": [
      [
        "CitationHandbook",
        "重复引用与详情",
        "跟随上下文切换两处相同引文，查看所在行与原始偏移，再打开对应章节的来源详情。"
      ],
      [
        "CitationRevision",
        "版本变更与未命中",
        "切换到已更新的原文，观察引文失效，使用新引文重新定位。无来源时保留明确反馈。"
      ],
      [
        "CitationReader",
        "长文与多条引文",
        "切换三条摘录，展开全文后跳到相应段落。打开只读模式可锁定来源操作。"
      ]
    ]
  },
  "Confidence": {
    "intro": "比较业务数据中的评分，调整核对阈值，筛选低置信度项。达标占比仅计算有效评分，不能据此判断答案是否正确。",
    "props": [
      [
        "items",
        "readonly ConfidenceItem[]",
        "每项含唯一 id、title、score，可选 source。无效值与空值归入未评分。"
      ],
      [
        "scale",
        "'percent' | 'ratio'",
        "默认 0 至 100 分，ratio 读取 0 至 1 的比例。显式百分号始终按百分比。"
      ],
      [
        "threshold / defaultThreshold",
        "number",
        "0 至 100 的整数百分比，默认 80，等于阈值也算达标。受控且不提供回调时不可调整。"
      ],
      [
        "onThresholdChange",
        "(percent: number) => void",
        "每次增减 5 个百分点，返回新的阈值。"
      ],
      [
        "activeId / onSelect",
        "string / (id: string) => void",
        "用稳定标识定位记录。未传回调时记录只读。"
      ],
      [
        "filter / onFilter",
        "string / (label: string, ids: string[]) => void",
        "由父组件持有已应用条件。预览后点应用才发送完整匹配标识，清除时传空字符串和空数组。"
      ],
      [
        "disabled / aria-label / className / style",
        "boolean / string / string / CSSProperties",
        "禁用交互、指定区域名称或自定义布局。"
      ]
    ],
    "cases": [
      [
        "ConfidenceQueue",
        "待核对队列",
        "按 5 个百分点调整阈值。切换评分范围，点一条记录定位到复核任务。"
      ],
      [
        "ConfidenceUnits",
        "比例和百分比",
        "切换数据单位，观察 0、1、百分号、空值和越界评分如何处理。"
      ],
      [
        "ConfidenceScope",
        "联动处理清单",
        "先预览低分或未评分记录，再应用到下方清单。修改阈值不会直接替换已应用的筛选。"
      ]
    ]
  },
  "RiskCheck": {
    "intro": "按业务系统提供的风险等级汇总检查结果，回看风险原因并选择下一步处理的记录。未提供等级时显示未检查。",
    "props": [
      [
        "items",
        "readonly RiskItem[]",
        "提供 id、title、level，可附 reason。保留自定义等级，空值归入未检查。组件只展示外部检查结果。"
      ],
      [
        "level / defaultLevel",
        "string",
        "默认空字符串表示所有等级，指定 level 后由上层控制预览范围。"
      ],
      [
        "onLevelChange",
        "(level: string) => void",
        "点击分组时触发。切换分组不会修改记录。"
      ],
      [
        "activeId / onSelect",
        "string / (id: string) => void",
        "用稳定标识定位记录。未传回调时记录只读。"
      ],
      [
        "filter / onFilter",
        "string / (label: string, ids: string[]) => void",
        "由父组件持有已应用条件。预览后点应用才发送完整匹配标识，清除时传空字符串和空数组。"
      ],
      [
        "disabled / aria-label / className / style",
        "boolean / string / string / CSSProperties",
        "禁用交互、指定区域名称或自定义布局。"
      ]
    ],
    "cases": [
      [
        "RiskTriage",
        "按级别排查",
        "查看风险分布，切换风险级别并定位工单，核对检测依据。"
      ],
      [
        "RiskResolve",
        "人工复核",
        "对选定的预警二次确认后标记复核通过，可撤销。分布同步更新。"
      ],
      [
        "RiskScope",
        "下发待办清单",
        "选择级别后按标识筛选下方待办。切换检查结果预览不改变已提交范围。"
      ]
    ]
  },
  "EvalSet": {
    "intro": "从导入的评测记录按分类筛选，查找同名样本并按标识精确定位。",
    "props": [
      [
        "items",
        "readonly EvalSetItem[]",
        "每项提供唯一非空 id、标题 title、分类 category 和评测状态 status。可选 code 用于显示和查找业务编号，选中事件始终返回 id。"
      ],
      [
        "activeId / onSelect",
        "string / (id: string) => void",
        "按标识受控定位，省略 activeId 时由内部维护。"
      ],
      [
        "filter / onFilter",
        "string / (category: string) => void",
        "精确匹配分类，空字符串表示全部。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "锁定交互或自定义标题。"
      ],
      [
        "style / className",
        "CSSProperties / string",
        "设置面板样式及附加类名。"
      ]
    ],
    "cases": [
      [
        "SampleQueue",
        "分类与样本查找",
        "过滤分类后查找问题，回车选中当前页首项。"
      ],
      [
        "SampleFocus",
        "跨页定位和清空",
        "定位末页记录，清空后查看空状态。"
      ],
      [
        "SampleReview",
        "联动参考答案",
        "在样本集中选择一项，同步查看对应的参考答案和模型输出。"
      ]
    ]
  },
  "ReferenceAnswer": {
    "intro": "对照参考内容和候选回答，定位文本差异与逐字匹配的位置，按需打开来源详情。",
    "props": [
      [
        "recordId / question",
        "string / string",
        "唯一记录标识和问题。切换记录时清空查找。"
      ],
      [
        "reference / answer",
        "string / string",
        "参考答案与候选回答。默认对比共同前后缀之间的差异区，检索时改为精确命中高亮。"
      ],
      [
        "onDetail",
        "() => void",
        "打开宿主提供的来源详情。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "锁定交互或自定义标题。"
      ],
      [
        "style / className",
        "CSSProperties / string",
        "设置面板样式及附加类名。"
      ]
    ],
    "cases": [
      [
        "AnswerAudit",
        "高亮差异",
        "对照候选回答与参考答案，切换两个版本。"
      ],
      [
        "AnswerLookup",
        "检索并定位来源",
        "输入关键字逐字查找匹配，通过来源详情回查文档。"
      ],
      [
        "AnswerMissing",
        "缺失与恢复",
        "查看缺失答案的提示，恢复后核对全文一致性。"
      ]
    ]
  },
  "BlindVote": {
    "intro": "隐藏两份回答的原始顺序，确认偏好后由宿主记录并揭示来源。",
    "props": [
      [
        "recordId / question",
        "string / string",
        "唯一标识及问题，切换记录会丢弃未确认的选择。"
      ],
      [
        "answerA / answerB",
        "string / string",
        "两份待测答案，缺少任意一份时禁止投票。"
      ],
      [
        "swap",
        "boolean",
        "是否交换顺序，默认按标识稳定分配。正式盲测可由服务端指定顺序。"
      ],
      [
        "value / onVote",
        "string / (value: string) => string | void",
        "空值表示未投票。确认后返回 A、B、平局或均不合格。回传新值后揭示结果。返回非空错误允许重试。省略回调时只读。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "锁定交互或自定义标题。"
      ],
      [
        "style / className",
        "CSSProperties / string",
        "设置面板样式及附加类名。"
      ]
    ],
    "cases": [
      [
        "VoteRound",
        "盲测与偏好",
        "选择回答或平局，确认后查看原始来源。"
      ],
      [
        "VoteGuard",
        "校验与重试",
        "未获准时投票被拒，开启权限后再次确认。"
      ],
      [
        "VoteHistory",
        "只读与缺失数据",
        "检查已存投票，切换至回答未就绪的记录。"
      ]
    ]
  },
  "EvalRubric": {
    "intro": "围绕实际回答和评分依据，为每个维度选择完成度。预览加权结果，确认后提交总分。",
    "props": [
      [
        "recordId / question",
        "string / string",
        "记录唯一标识与问题。无标识显示空状态，切换记录清除未提交草稿。"
      ],
      [
        "disabled",
        "boolean",
        "暂时禁用操作。不传写回回调时只读，回调返回非空字符串会保留草稿并显示错误。按 Esc 可放弃修改。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "面板标题与可访问名称、自定义类名和根节点样式。"
      ],
      [
        "answer / criteria",
        "string / string",
        "回答和评分依据，缺失问题或回答时禁止评分。"
      ],
      [
        "dimensions",
        "readonly EvalDimension[]",
        "每项由唯一 title、正数 weight 与说明 hint 构成。默认权重为 50、30、20。"
      ],
      [
        "value / onScore",
        "string / (score: string) => string | void",
        "当前总分为 0 至 100，空串表示未评分。五档输入按权重汇总，四舍五入后确认写回。"
      ]
    ],
    "cases": [
      [
        "RubricSupport",
        "客服量表",
        "从准确性、完整性和可用性三方面判断回答，选完所有分档查看总分，再确认评分。"
      ],
      [
        "RubricWeights",
        "自定义权重",
        "入馆材料齐全占三份，简洁清晰占一份。组件自动归一化权重，允许对原有分数重新评估。"
      ],
      [
        "RubricPolicy",
        "权限与业务限制",
        "尝试给出全满分，查看业务端的复核提示。修订一个维度后重新提交，切换只读查看结果。"
      ]
    ]
  },
  "ErrorLabels": {
    "intro": "按业务场景标注回答中的问题，保留原有分类。支持多选、一次添加多个标签和确认清空。",
    "props": [
      [
        "recordId / question",
        "string / string",
        "记录唯一标识与问题。无标识显示空状态，切换记录清除未提交草稿。"
      ],
      [
        "disabled",
        "boolean",
        "暂时禁用操作。不传写回回调时只读，回调返回非空字符串会保留草稿并显示错误。按 Esc 可放弃修改。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "面板标题与可访问名称、自定义类名和根节点样式。"
      ],
      [
        "answer / options",
        "string / readonly string[]",
        "回答和预设标签列表，允许标注空回答。"
      ],
      [
        "value / onLabel",
        "string / (tags: string) => string | void",
        "兼容中英文逗号、分号、顿号、竖线和换行，确认后用顿号分隔。清空返回空串。自定义标签每个最多 32 个字符。"
      ]
    ],
    "cases": [
      [
        "LabelFact",
        "已有标记",
        "复核发货时效承诺。保留不在预设清单内的标签，或清空后确认移除全部标记。"
      ],
      [
        "LabelCustom",
        "自定义与校验",
        "在输入框用逗号分隔多个标签，按回车添加。业务端限制最多两项，超出后调整并重试。"
      ],
      [
        "LabelQueue",
        "同名样本",
        "输入自定义标签后切换到同名问题，检查草稿隔离。空回答也可标注信息遗漏。"
      ]
    ]
  },
  "RegressionCompare": {
    "intro": "按样本对照当前与基线分数，用容差区分进步、退步与持平。两次分数都有效的记录才纳入平均分差。",
    "props": [
      [
        "tolerance / defaultTolerance",
        "number",
        "允许的绝对分差，0 到 100 的整数，默认 0。等于边界算持平。受控且没有回调时只读。"
      ],
      [
        "onToleranceChange",
        "(value: number) => void",
        "拖动、方向键或单步增减时发出新的容差。"
      ],
      [
        "items",
        "readonly EvalQualityItem[]",
        "每条含唯一 id、标题 title、当前分数 score，可选基线分 baseline 和分类 category。分数为 0 至 100 的十进制字符串，可带百分号。0 分有效，空值、越界或无效数值按缺分处理。"
      ],
      [
        "activeId / onSelect",
        "string / (id: string) => void",
        "使用稳定标识选中样本，翻页或筛选后仍可追踪原始记录。不提供回调时行只读。"
      ],
      [
        "filter / onFilter",
        "string / (filter: string) => void",
        "预览后点应用发送包含当前数值的条件。清除传空串。用 matchEvalQuality(组件名, filter, score, baseline) 对更新后的记录重新求值。"
      ],
      [
        "disabled / aria-label / className / style",
        "boolean / string / string / CSSProperties",
        "禁用操作、自定义区域名称或样式。"
      ]
    ],
    "cases": [
      [
        "RegressionDelta",
        "定位回归样本",
        "切换分组、翻页或点击样本，检查同名任务的真实分差。"
      ],
      [
        "RegressionTolerance",
        "容差边界",
        "用方向键修改容差。观察边界值、零分、无基线样本，切换为空数据检查占位。"
      ],
      [
        "RegressionScope",
        "联动复测队列",
        "选择退步并应用筛选，再调整容差。已下发的复测队列只在重新应用时变化。"
      ]
    ]
  },
  "QualityGate": {
    "intro": "按可调门槛实时检查样本达标率。查看未达标与未评分清单，预览后把选定的分数规则应用到业务页。",
    "props": [
      [
        "threshold / defaultThreshold",
        "number",
        "0 到 100 的整数，默认 80，等于门槛算达标。指定 threshold 且无回调时只读。"
      ],
      [
        "onThresholdChange",
        "(value: number) => void",
        "拖动、方向键或单步增减时返回新门槛。"
      ],
      [
        "items",
        "readonly EvalQualityItem[]",
        "每条含唯一 id、标题 title、当前分数 score，可选基线分 baseline 和分类 category。分数为 0 至 100 的十进制字符串，可带百分号。0 分有效，空值、越界或无效数值按缺分处理。"
      ],
      [
        "activeId / onSelect",
        "string / (id: string) => void",
        "使用稳定标识选中样本，翻页或筛选后仍可追踪原始记录。不提供回调时行只读。"
      ],
      [
        "filter / onFilter",
        "string / (filter: string) => void",
        "预览后点应用发送包含当前数值的条件。清除传空串。用 matchEvalQuality(组件名, filter, score, baseline) 对更新后的记录重新求值。"
      ],
      [
        "disabled / aria-label / className / style",
        "boolean / string / string / CSSProperties",
        "禁用操作、自定义区域名称或样式。"
      ]
    ],
    "cases": [
      [
        "GateThreshold",
        "验收门槛",
        "拖动门槛或精确增减 1 分。点选未达标条目定位原始样本。"
      ],
      [
        "GateCoverage",
        "补录与清空",
        "补录缺失评分，查看有效样本覆盖与达标率，再切换空表或恢复数据。"
      ],
      [
        "GateScope",
        "联动整改清单",
        "下发未达标条件，修正当前分数后自动重新计算命中行，清除后显示全部。"
      ]
    ]
  },
  "EvalVerdict": {
    "intro": "结合当前评分和已有理由给出验收意见。选择通过、退回或待验收，填写理由后确认。",
    "props": [
      [
        "recordId / question",
        "string / string",
        "记录唯一标识与问题。无标识显示空状态，切换记录清除未提交草稿。"
      ],
      [
        "disabled",
        "boolean",
        "暂时禁用操作。不传写回回调时只读，回调返回非空字符串会保留草稿并显示错误。按 Esc 可放弃修改。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "面板标题与可访问名称、自定义类名和根节点样式。"
      ],
      [
        "score",
        "string",
        "当前分数，缺失或超出 0 至 100 时禁止通过。"
      ],
      [
        "value / reason",
        "string / string",
        "当前验收状态和已有验收理由。"
      ],
      [
        "onDecide",
        "(value: string, reason: string) => string | void",
        "返回通过、退回或待验收及去除首尾空白的理由。理由必填，最多 300 字。业务端负责最终权限和门槛校验。"
      ]
    ],
    "cases": [
      [
        "VerdictDesk",
        "提交验收",
        "选择验收结果并尝试提交空白理由。补全后确认写回，也可重新提交为待验收。"
      ],
      [
        "VerdictGate",
        "评分与验收联动",
        "缺少分数时无法通过。完成量表评分后尝试通过，项目要求至少 80 分。"
      ],
      [
        "VerdictArchive",
        "归档与空状态",
        "只读查看退回理由，清除当前记录后显示选择提示。"
      ]
    ]
  },
  "AiWorkspace": {
    "intro": "让导航、当前任务与检查面板共享工作区。拖动调整栏宽，收起侧栏或专注单区，窄屏切换保留编辑进度。",
    "props": [
      [
        "navigation / main / aside",
        "ReactNode",
        "导航、正文与辅助区。main 未提供时使用默认内容，省略空区域。容器不足 920px 最多双栏，不足 680px 单区切换，隐藏区保持挂载。"
      ],
      [
        "header / footer",
        "ReactNode",
        "跨栏显示的顶部内容和底部操作，面板内部滚动时保持可见。"
      ],
      [
        "title / aria-label",
        "string",
        "工作区可见标题和无障碍名称。"
      ],
      [
        "navigationLabel / mainLabel / asideLabel",
        "string",
        "覆盖区域名称，可点击或用方向键、Home 和 End 切换。"
      ],
      [
        "activeRegion / defaultRegion",
        "\"navigation\" | \"main\" | \"aside\"",
        "受控当前区和非受控初始区，默认 main。传入 activeRegion 时用 onRegionChange 更新。"
      ],
      [
        "onRegionChange",
        "(region: \"navigation\" | \"main\" | \"aside\") => void",
        "选区、收起当前区或重置时通知宿主。"
      ],
      [
        "bodyHeight",
        "number",
        "区域滚动高度上限，单位 px，默认 600，可设 120 至 4000。"
      ],
      [
        "storageKey",
        "string",
        "按类型和键在本机保存折叠、区域及栏宽偏好，不保存内容。未指定时不写浏览器存储。"
      ],
      [
        "onLayoutChange",
        "(layout: { region: string; navigation: number; aside: number; collapsed: string[] }) => void",
        "用户提交布局变化时返回当前区、两侧宽度偏好（百分比）及收起区。可拖动分隔条，也可按左右键微调，Enter 还原。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "外框附加类名及行内样式。"
      ]
    ],
    "cases": [
      [
        "WorkspaceReview",
        "多区协同复核",
        "从待办选择客户问题，在回复区编辑并对照原建议，切换记录保留草稿。"
      ],
      [
        "WorkspaceMemory",
        "折叠与布局记忆",
        "收起区域或调整栏宽，重新打开工作区检查偏好。重置布局可恢复初始状态。"
      ],
      [
        "WorkspaceFocus",
        "步骤驱动聚焦",
        "从样本池选择城市，填写调研目标后生成任务单，自动定位到核对区域。"
      ]
    ]
  },
  "ChatLayout": {
    "intro": "让会话、消息、参考资料和发送框独立布局。欢迎界面可按会话内容切换，消息滚动时保留底部输入区。",
    "props": [
      [
        "empty / welcome",
        "boolean / ReactNode",
        "empty 为 true 且提供 welcome 时展示欢迎内容，已挂载的消息区域保留状态。"
      ],
      [
        "follow",
        "boolean",
        "默认开启。新消息到达时，处于正文底部才自动跟随。使用自带滚动的消息列表时可关闭。"
      ],
      [
        "navigation / main / aside",
        "ReactNode",
        "导航、正文与辅助区。main 未提供时使用默认内容，省略空区域。容器不足 920px 最多双栏，不足 680px 单区切换，隐藏区保持挂载。"
      ],
      [
        "header / footer",
        "ReactNode",
        "跨栏显示的顶部内容和底部操作，面板内部滚动时保持可见。"
      ],
      [
        "title / aria-label",
        "string",
        "工作区可见标题和无障碍名称。"
      ],
      [
        "navigationLabel / mainLabel / asideLabel",
        "string",
        "覆盖区域名称，可点击或用方向键、Home 和 End 切换。"
      ],
      [
        "activeRegion / defaultRegion",
        "\"navigation\" | \"main\" | \"aside\"",
        "受控当前区和非受控初始区，默认 main。传入 activeRegion 时用 onRegionChange 更新。"
      ],
      [
        "onRegionChange",
        "(region: \"navigation\" | \"main\" | \"aside\") => void",
        "选区、收起当前区或重置时通知宿主。"
      ],
      [
        "bodyHeight",
        "number",
        "区域滚动高度上限，单位 px，默认 600，可设 120 至 4000。"
      ],
      [
        "storageKey",
        "string",
        "按类型和键在本机保存折叠、区域及栏宽偏好，不保存内容。未指定时不写浏览器存储。"
      ],
      [
        "onLayoutChange",
        "(layout: { region: string; navigation: number; aside: number; collapsed: string[] }) => void",
        "用户提交布局变化时返回当前区、两侧宽度偏好（百分比）及收起区。可拖动分隔条，也可按左右键微调，Enter 还原。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "外框附加类名及行内样式。"
      ]
    ],
    "cases": [
      [
        "ChatBrief",
        "固定发送区",
        "用快捷问题填入发送框，多次提问。回复来自本地资料，向上翻阅时保持阅读位置。"
      ],
      [
        "ChatHistory",
        "独立会话草稿",
        "输入内容后先切换会话，返回原会话继续编辑并发送，消息按会话分开。"
      ],
      [
        "ChatWelcome",
        "从欢迎页开始",
        "选择筹备任务或直接提问，切换为对话，重新开始后恢复欢迎界面。"
      ]
    ]
  },
  "Copilot": {
    "intro": "将 AI 助手放在当前业务页面内，随选中记录更新上下文。宽屏可推挤、覆盖、浮动或上下内嵌，窄屏分区排列，切换时保留输入。",
    "props": [
      [
        "mode / defaultMode",
        "'push' | 'overlay' | 'floating' | 'embedded'",
        "受控模式或初始模式，默认 push。固定 mode 且未传 onModeChange 时隐藏切换入口。"
      ],
      [
        "onModeChange",
        "(mode: CopilotMode) => void",
        "请求切换展示方式。仅改变呈现位置，业务状态不变。"
      ],
      [
        "main / aside / footer",
        "ReactNode",
        "业务主体、辅助内容和底部操作区。Vue 可用同名具名插槽。收起面板不会卸载内容。"
      ],
      [
        "title / context",
        "string",
        "面板标题和当前记录的可读摘要。仅传入已授权的业务信息。"
      ],
      [
        "open / defaultOpen",
        "boolean",
        "受控展开状态或首次展开状态。默认展开。"
      ],
      [
        "onOpenChange",
        "(open: boolean) => void",
        "用户展开或收起时触发。受控时由宿主更新 open。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用布局控制或指定区域名称。插槽内操作的权限由宿主管理。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "自定义根容器的附加类名和样式。"
      ]
    ],
    "cases": [
      [
        "CopilotModes",
        "四种助手布局",
        "打开切换布局，在推挤、覆盖、浮动和内嵌间切换，确认输入内容不丢失。"
      ],
      [
        "CopilotContext",
        "客户跟进建议",
        "切换客户查看联动建议，确认后只更新选中客户的跟进记录。"
      ],
      [
        "CopilotDraft",
        "随时收起与继续",
        "从文稿打开助手，编辑草稿，按 Esc 收起。重新展开后应用编辑结果。"
      ]
    ]
  },
  "AiCanvas": {
    "intro": "组合可编辑画布、参考资料和 AI 助手。用选中文本发起改写或摘录，确认版本和撤销操作由宿主管理。",
    "props": [
      [
        "onSelection",
        "(selection: string) => void",
        "主画布内结束鼠标选取或 Shift 键选取时返回去除首尾空白的非空文本，不自动提交。"
      ],
      [
        "navigation / main / aside",
        "ReactNode",
        "导航、正文与辅助区。main 未提供时使用默认内容，省略空区域。容器不足 920px 最多双栏，不足 680px 单区切换，隐藏区保持挂载。"
      ],
      [
        "header / footer",
        "ReactNode",
        "跨栏显示的顶部内容和底部操作，面板内部滚动时保持可见。"
      ],
      [
        "title / aria-label",
        "string",
        "工作区可见标题和无障碍名称。"
      ],
      [
        "navigationLabel / mainLabel / asideLabel",
        "string",
        "覆盖区域名称，可点击或用方向键、Home 和 End 切换。"
      ],
      [
        "activeRegion / defaultRegion",
        "\"navigation\" | \"main\" | \"aside\"",
        "受控当前区和非受控初始区，默认 main。传入 activeRegion 时用 onRegionChange 更新。"
      ],
      [
        "onRegionChange",
        "(region: \"navigation\" | \"main\" | \"aside\") => void",
        "选区、收起当前区或重置时通知宿主。"
      ],
      [
        "bodyHeight",
        "number",
        "区域滚动高度上限，单位 px，默认 600，可设 120 至 4000。"
      ],
      [
        "storageKey",
        "string",
        "按类型和键在本机保存折叠、区域及栏宽偏好，不保存内容。未指定时不写浏览器存储。"
      ],
      [
        "onLayoutChange",
        "(layout: { region: string; navigation: number; aside: number; collapsed: string[] }) => void",
        "用户提交布局变化时返回当前区、两侧宽度偏好（百分比）及收起区。可拖动分隔条，也可按左右键微调，Enter 还原。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "外框附加类名及行内样式。"
      ]
    ],
    "cases": [
      [
        "CanvasRevision",
        "精简与采纳",
        "在原文区修改公告，侧栏对照本地精简规则给出的建议，采纳后可撤销。"
      ],
      [
        "CanvasSelection",
        "选区摘录",
        "在访谈正文拖选文字，核对下方摘录，确认收藏后定位至摘录本。也可使用键盘入口选择关键句。"
      ],
      [
        "CanvasVersions",
        "快照恢复",
        "编辑公告并保存新版本，在快照面板查看旧稿并恢复到可编辑画布。"
      ]
    ]
  },
  "AiDock": {
    "intro": "把任务、工具或快捷指令停靠到业务内容四周。拖动手柄吸附到最近的边缘，也可用方向键定位或点击手柄循环切换。窄屏左右停靠会转为纵向布局。",
    "props": [
      [
        "edge / defaultEdge",
        "'left' | 'right' | 'top' | 'bottom'",
        "受控边缘或初始位置，默认 right。固定 edge 且未传回调时隐藏移动手柄。"
      ],
      [
        "onEdgeChange",
        "(edge: AiDockEdge) => void",
        "落下手柄、点击手柄或按方向键时返回目标边缘。拖动预览不会提交位置。"
      ],
      [
        "main / aside / footer",
        "ReactNode",
        "业务主体、辅助内容和底部操作区。Vue 可用同名具名插槽。收起面板不会卸载内容。"
      ],
      [
        "title / context",
        "string",
        "面板标题和当前记录的可读摘要。仅传入已授权的业务信息。"
      ],
      [
        "open / defaultOpen",
        "boolean",
        "受控展开状态或首次展开状态。默认展开。"
      ],
      [
        "onOpenChange",
        "(open: boolean) => void",
        "用户展开或收起时触发。受控时由宿主更新 open。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用布局控制或指定区域名称。插槽内操作的权限由宿主管理。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "自定义根容器的附加类名和样式。"
      ]
    ],
    "cases": [
      [
        "DockEdges",
        "吸附位置与快捷键",
        "拖动手柄到任意边缘，或聚焦手柄按方向键。按 Esc 取消拖动。"
      ],
      [
        "DockTasks",
        "后台任务与最小化",
        "收起任务栏，在主区推进当前任务，展开后查看进度和下一项任务。"
      ],
      [
        "DockControlled",
        "受控位置与锁定",
        "从主区切换停靠位置，锁定后禁止移动，恢复默认布局后继续操作。"
      ]
    ]
  },
  "CompareLayout": {
    "intro": "在同一问题下并排核对两份内容，按阅读进度同步长文，底部统一评价。窄屏切换回答仍保留两侧状态。",
    "props": [
      [
        "syncScroll / defaultSyncScroll",
        "boolean",
        "受控同步开关或初始值，默认开启。按 main 和 aside 各自可滚动距离同步，内部自带滚动的组件应使用自身滚动事件。"
      ],
      [
        "onSyncScrollChange",
        "(sync: boolean) => void",
        "点击同步按钮时通知宿主。"
      ],
      [
        "navigation / main / aside",
        "ReactNode",
        "导航、正文与辅助区。main 未提供时使用默认内容，省略空区域。容器不足 920px 最多双栏，不足 680px 单区切换，隐藏区保持挂载。"
      ],
      [
        "header / footer",
        "ReactNode",
        "跨栏显示的顶部内容和底部操作，面板内部滚动时保持可见。"
      ],
      [
        "title / aria-label",
        "string",
        "工作区可见标题和无障碍名称。"
      ],
      [
        "navigationLabel / mainLabel / asideLabel",
        "string",
        "覆盖区域名称，可点击或用方向键、Home 和 End 切换。"
      ],
      [
        "activeRegion / defaultRegion",
        "\"navigation\" | \"main\" | \"aside\"",
        "受控当前区和非受控初始区，默认 main。传入 activeRegion 时用 onRegionChange 更新。"
      ],
      [
        "onRegionChange",
        "(region: \"navigation\" | \"main\" | \"aside\") => void",
        "选区、收起当前区或重置时通知宿主。"
      ],
      [
        "bodyHeight",
        "number",
        "区域滚动高度上限，单位 px，默认 600，可设 120 至 4000。"
      ],
      [
        "storageKey",
        "string",
        "按类型和键在本机保存折叠、区域及栏宽偏好，不保存内容。未指定时不写浏览器存储。"
      ],
      [
        "onLayoutChange",
        "(layout: { region: string; navigation: number; aside: number; collapsed: string[] }) => void",
        "用户提交布局变化时返回当前区、两侧宽度偏好（百分比）及收起区。可拖动分隔条，也可按左右键微调，Enter 还原。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "外框附加类名及行内样式。"
      ]
    ],
    "cases": [
      [
        "CompareResponses",
        "长文同步阅读",
        "滚动任一回答，另一侧按阅读进度同步。关闭同步可单独核对执行细则。"
      ],
      [
        "CompareStreams",
        "双路流式生成",
        "运行两种速度的本地流式示例，观察两路独立完成，支持暂停、继续与重放。"
      ],
      [
        "CompareDecision",
        "统一评价",
        "在两个回答中选择一项，填写理由并确认，清空后可再次评价。"
      ]
    ]
  },
  "AiInspector": {
    "intro": "检查当前选中对象的业务字段，再查看辅助内容并执行下一步操作。按记录标识切换明细，保留业务主区的筛选状态。",
    "props": [
      [
        "recordId",
        "string",
        "当前记录的公开编号，变化后恢复精简字段视图。不要传入敏感标识。"
      ],
      [
        "fields",
        "readonly AiInspectorField[]",
        "每项含 label 和 value 两个字符串。默认展示前四项，可展开其余字段。空字符串显示占位符。"
      ],
      [
        "main / aside / footer",
        "ReactNode",
        "业务主体、辅助内容和底部操作区。Vue 可用同名具名插槽。收起面板不会卸载内容。"
      ],
      [
        "title / context",
        "string",
        "面板标题和当前记录的可读摘要。仅传入已授权的业务信息。"
      ],
      [
        "open / defaultOpen",
        "boolean",
        "受控展开状态或首次展开状态。默认展开。"
      ],
      [
        "onOpenChange",
        "(open: boolean) => void",
        "用户展开或收起时触发。受控时由宿主更新 open。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用布局控制或指定区域名称。插槽内操作的权限由宿主管理。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "自定义根容器的附加类名和样式。"
      ]
    ],
    "cases": [
      [
        "InspectorRecord",
        "按编号检查同名记录",
        "切换同名项目，展开完整字段后检查不同记录的归属和期限。"
      ],
      [
        "InspectorEvidence",
        "引用依据与定位",
        "选择不同条款，查看摘录和页码，返回对应段落复核原文。"
      ],
      [
        "InspectorActions",
        "复核、清空和撤回",
        "确认当前申请后检查状态。清空选区时收起检查面板，也可撤回复核。"
      ]
    ]
  },
  "AiWelcome": {
    "intro": "从推荐任务或最近记录进入工作区。选择入口时返回任务 ID，提供 main 后自动折叠欢迎区，在任务间往返时保留输入。",
    "props": [
      [
        "description",
        "string",
        "显示在标题下方的任务说明。"
      ],
      [
        "items",
        "readonly AiWelcomeItem[]",
        "提供唯一 id 和 title，可选 description、disabled 和 kind。用 recent 展示历史任务，默认 task。"
      ],
      [
        "selectedId / defaultSelectedId",
        "string",
        "受控或初始选中 ID，返回入口可见上次选择。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "点击有效入口时触发，提供 main 时还会请求折叠。aside 与 footer 始终可见。"
      ],
      [
        "main / aside / footer",
        "ReactNode",
        "业务主体、辅助内容和底部操作区。Vue 可用同名具名插槽。收起面板不会卸载内容。"
      ],
      [
        "title / context",
        "string",
        "面板标题和当前记录的可读摘要。仅传入已授权的业务信息。"
      ],
      [
        "open / defaultOpen",
        "boolean",
        "受控展开状态或首次展开状态。默认展开。"
      ],
      [
        "onOpenChange",
        "(open: boolean) => void",
        "用户展开或收起时触发。受控时由宿主更新 open。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用布局控制或指定区域名称。插槽内操作的权限由宿主管理。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "自定义根容器的附加类名和样式。"
      ]
    ],
    "cases": [
      [
        "WelcomeTasks",
        "按目标打开工作区",
        "选择整理资料、核对差异或生成简报，进入对应内容后返回入口切换任务。"
      ],
      [
        "WelcomeRecent",
        "最近任务与草稿",
        "按编号恢复最近的编辑草稿，权限不足的记录不可打开。"
      ],
      [
        "WelcomePrompt",
        "推荐问题联动发送框",
        "选择问题自动填入发送框，可继续改写后提交，也可手动输入。"
      ]
    ]
  },
  "ComponentTree": {
    "intro": "在页面与区域中查找组件，选中节点后与属性面板共享选择。复制和移除操作提交新的页面方案。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "onChange",
        "(plan: PagePlan) => void",
        "确认编辑后返回完整的新方案，宿主更新 plan 并决定是否保存。"
      ]
    ],
    "cases": [
      [
        "TreeInspector",
        "树与属性联动",
        "搜索“柱状图”或选中主表，直接在属性面板修改字段与组件设置。"
      ],
      [
        "TreeHistory",
        "复制、删除与撤销",
        "复制一个组件，再移除副本。通过撤销和重做核对节点与选中项。"
      ],
      [
        "TreeWorkspace",
        "多区结构检查",
        "在三栏工作空间内折叠分区、查找节点，切换只读模式检查权限。"
      ]
    ]
  },
  "LayoutEditor": {
    "intro": "在网格内调整顺序和宽度，或为页面选择 AI 布局。分区引用组件标识，调整位置后保留字段和事件。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "onChange",
        "(plan: PagePlan) => void",
        "确认编辑后返回完整的新方案，宿主更新 plan 并决定是否保存。"
      ]
    ],
    "cases": [
      [
        "LayoutArrange",
        "网格排序与宽度",
        "拖动组件，在半宽与全宽间切换。对照下方的布局示意确认顺序。"
      ],
      [
        "LayoutRegions",
        "工作空间分区",
        "将组件移到另一区域，观察下方组件树的分区变化。"
      ],
      [
        "LayoutComparePlans",
        "方案对比与恢复",
        "调整分区并保存一个版本，继续编辑后恢复保存的方案。"
      ]
    ]
  },
  "PropertyPanel": {
    "intro": "按选中对象编辑页面标题、主表字段或组件设置，修改后的方案由调用方统一保存。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "onChange",
        "(plan: PagePlan) => void",
        "确认编辑后返回完整的新方案，宿主更新 plan 并决定是否保存。"
      ]
    ],
    "cases": [
      [
        "PropertyTitles",
        "标题编辑",
        "编辑页面标题或组件名称，查看最新值并恢复初始标题。"
      ],
      [
        "PropertyColumns",
        "主表列管理",
        "调整主表列的可见性与顺序，用示例数据预览当前列。"
      ],
      [
        "PropertyChart",
        "图表配置",
        "切换图表宽度和聚合方式，查看绑定字段、指标和统计规则。"
      ]
    ]
  },
  "BindingEditor": {
    "intro": "把组件连接到页面字段。传入同一份数据集后，可以在编辑时核对取值，提交结果仍是可校验的页面方案。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "onChange",
        "(plan: PagePlan) => void",
        "确认编辑后返回完整的新方案，宿主更新 plan 并决定是否保存。"
      ],
      [
        "data",
        "Dataset",
        "列名和顺序应与方案字段一致。编辑器只展示脱敏样本，不写入原表。"
      ]
    ],
    "cases": [
      [
        "BindingSheet",
        "从数据表绑定字段",
        "切换列表标题字段，对照导入表前几条记录核对显示内容。"
      ],
      [
        "BindingChart",
        "维度与指标",
        "调整图表分组字段与取值列，检查当前汇总规则。"
      ],
      [
        "BindingWrite",
        "录入字段与权限",
        "查看项目预算的写回目标，在锁定和可编辑状态间切换。"
      ]
    ]
  },
  "EventEditor": {
    "intro": "设置触发后的动作与作用范围，将组件事件连接到主表、其他组件或整个页面。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "onChange",
        "(plan: PagePlan) => void",
        "确认编辑后返回完整的新方案，宿主更新 plan 并决定是否保存。"
      ]
    ],
    "cases": [
      [
        "EventFilter",
        "筛选范围",
        "修改部门筛选的目标，核对事件会影响哪些区域。"
      ],
      [
        "EventSelection",
        "选择与详情",
        "从列表或描述组件切换事件来源，检查触发行为和目标。"
      ],
      [
        "EventTrace",
        "联动与追踪",
        "调整事件后，通过血缘图追踪消息传到的组件。"
      ]
    ]
  },
  "DataLineage": {
    "intro": "把字段来源、绑定组件与动作目标放在同一视图。选择节点可同步定位属性、绑定或联动设置。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ]
    ],
    "cases": [
      [
        "LineageFields",
        "追踪字段",
        "从图中选择数据节点，查看其使用的维度和指标。"
      ],
      [
        "LineageBinding",
        "修改字段后复核",
        "从图中定位组件，修改绑定后核对来源是否随之更新。"
      ],
      [
        "LineagePages",
        "切换业务视图",
        "切换两种业务页面，比较不同布局中的字段来源与动作路径。"
      ]
    ]
  },
  "AssemblyDebugger": {
    "intro": "用宿主记录的事件检查联动路径和执行结果。默认测试只做静态检查，可用 onTest 接入宿主的测试环境。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "events",
        "AssemblyEvent[]",
        "事件包括 id、source、action、target、message、time（毫秒）与 status，状态为 ok、error 或 ignored。"
      ],
      [
        "onClear",
        "() => void",
        "请求清空当前事件日志。"
      ],
      [
        "onTest",
        "(id: string) => void",
        "测试当前组件时传出绑定 id。在本机沙箱模拟，避免调用真实写入接口。"
      ]
    ],
    "cases": [
      [
        "DebugFilter",
        "测试筛选联动",
        "触发筛选测试，使用真实示例行计算命中数量并写入日志。"
      ],
      [
        "DebugFailure",
        "异常定位与恢复",
        "模拟目标不可用和恢复，比较失败与成功记录，随时清空日志。"
      ],
      [
        "DebugHistory",
        "事件记录与追踪",
        "查看多种执行结果，切换选中组件并追加测试事件。"
      ]
    ]
  },
  "PageNavigator": {
    "intro": "管理多个独立页面。选中、排序、重命名和删除都由宿主更新，保持页面标识稳定，切换时可以保留各页配置。",
    "props": [
      [
        "items",
        "{ id: string; title: string }[]",
        "依显示顺序传入页面，id 需唯一，重命名与排序时保持不变。"
      ],
      [
        "activeId",
        "string",
        "当前页面 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "通知宿主切换页面。"
      ],
      [
        "onAdd",
        "() => void",
        "新增页面。宿主分配新 id，并更新列表及选中项。"
      ],
      [
        "onRename",
        "(id: string, title: string) => void",
        "提交新页面标题。"
      ],
      [
        "onRemove",
        "(id: string) => void",
        "确认移除后通知宿主，需同步更新选中状态。"
      ],
      [
        "onMove",
        "(id: string, toIndex: number) => void",
        "提交目标位置，从 0 开始。"
      ],
      [
        "disabled",
        "boolean",
        "禁用导航操作。"
      ]
    ],
    "cases": [
      [
        "NavigatorTabs",
        "分页面编辑",
        "切换页面并修改标题，返回之前的页面查看保留的配置。"
      ],
      [
        "NavigatorManage",
        "增加、排序与删除",
        "新增页面，为当前页面重命名、调整顺序或确认移除。"
      ],
      [
        "NavigatorPermissions",
        "只读与操作权限",
        "切换页面管理权限，比较仅浏览和允许调整页面顺序两种状态。"
      ]
    ]
  },
  "FieldExplorer": {
    "intro": "按字段核对空值、去重数量和数据分布，搜索某个取值可定位对应记录，切换组件可查看其绑定字段。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "data",
        "Dataset",
        "与方案字段同名且顺序一致的本机数据集。传入前应按用户权限过滤可访问的数据。"
      ]
    ],
    "cases": [
      [
        "ExploreFields",
        "字段概况",
        "在项目、部门和金额之间切换，比较有效值、缺失值和不同取值的数量。"
      ],
      [
        "ExploreDistribution",
        "分布检索",
        "输入关键词缩小取值范围，点选分布条查看命中的来源行。"
      ],
      [
        "ExploreSelection",
        "绑定定位",
        "在组件树中选中不同节点，观察探查字段随绑定对象切换。"
      ]
    ]
  },
  "TransformEditor": {
    "intro": "在指定组件内筛选、排序和截取记录，提交前可查看结果，保留原表和其他组件的取值范围。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "onChange",
        "(plan: PagePlan) => void",
        "确认编辑后返回完整的新方案，宿主更新 plan 并决定是否保存。"
      ],
      [
        "data",
        "Dataset",
        "与方案字段同名且顺序一致的本机数据集。传入前应按用户权限过滤可访问的数据。"
      ]
    ],
    "cases": [
      [
        "TransformRows",
        "局部筛选",
        "设置筛选条件，核对结果条数后应用到选中的组件。"
      ],
      [
        "TransformSort",
        "排序截取",
        "选择数值列并指定排序方向，限制最多显示条数，查看排序后的数据。"
      ],
      [
        "TransformCompare",
        "转换对照",
        "比较转换前后的记录和顺序，撤销设置后检查原始数据。"
      ]
    ]
  },
  "ConditionEditor": {
    "intro": "按来源行的字段判断事件能否执行。可在修改时查看符合条件的记录，只有命中时才放行联动。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "onChange",
        "(plan: PagePlan) => void",
        "确认编辑后返回完整的新方案，宿主更新 plan 并决定是否保存。"
      ],
      [
        "data",
        "Dataset",
        "与方案字段同名且顺序一致的本机数据集。传入前应按用户权限过滤可访问的数据。"
      ]
    ],
    "cases": [
      [
        "ConditionGuard",
        "触发门槛",
        "调整金额条件，核对满足触发要求的记录，再应用到当前组件。"
      ],
      [
        "ConditionHits",
        "命中检查",
        "修改示例数据后复核条件，查看命中数量和记录变化。"
      ],
      [
        "ConditionLink",
        "条件联动",
        "同时查看触发条件与事件配置，核对动作和联动对象。"
      ]
    ]
  },
  "ActionChain": {
    "intro": "在主动作后按序执行多个附加动作。可以筛选主表、选中另一组件中的记录或展示提示。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "onChange",
        "(plan: PagePlan) => void",
        "确认编辑后返回完整的新方案，宿主更新 plan 并决定是否保存。"
      ],
      [
        "data",
        "Dataset",
        "与方案字段同名且顺序一致的本机数据集。传入前应按用户权限过滤可访问的数据。"
      ]
    ],
    "cases": [
      [
        "ChainTargets",
        "多目标",
        "追加筛选、选中或提示动作，检查各步骤的联动目标。"
      ],
      [
        "ChainOrder",
        "步骤排序",
        "调整附加动作的先后顺序，应用新编排后可撤销。"
      ],
      [
        "ChainRun",
        "联动试验",
        "修改动作后操作来源组件，核对接收方与当前记录。"
      ]
    ]
  },
  "StateInspector": {
    "intro": "查看组件当前的数据范围、筛选字段和选中记录。固定快照后继续操作，将实时状态与快照对照。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "data",
        "Dataset",
        "与方案字段同名且顺序一致的本机数据集。传入前应按用户权限过滤可访问的数据。"
      ],
      [
        "states",
        "RuntimeState[]",
        "按组件 id 传入可见行数 count、原表中从 0 开始的选中行号 selected 和筛选字段 filters。"
      ]
    ],
    "cases": [
      [
        "StateLive",
        "选中行",
        "切换记录，对照绑定字段和当前取值。"
      ],
      [
        "StateDiff",
        "快照对比",
        "固定当前状态后调整选中项，检查差异并清除快照。"
      ],
      [
        "StateScope",
        "范围追踪",
        "切换来源和目标，检查筛选后各自可见的数据条数。"
      ]
    ]
  },
  "BreakpointDebugger": {
    "intro": "为来源组件设置断点，暂停后检查触发条件和目标。选择继续执行或跳过本次事件。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "data",
        "Dataset",
        "与方案字段同名且顺序一致的本机数据集。传入前应按用户权限过滤可访问的数据。"
      ],
      [
        "breakpoints",
        "string[]",
        "已启用断点的来源组件 ID 列表。"
      ],
      [
        "onBreakpointsChange",
        "(ids: string[]) => void",
        "返回新的断点列表，宿主据此在执行前拦截目标事件。"
      ],
      [
        "paused",
        "PausedAction",
        "当前暂停事件的 source、action、target、可选行号 index 与条件命中标志 matched。"
      ],
      [
        "onResume",
        "(proceed: boolean) => void",
        "继续时传入 true，跳过时传入 false。每个暂停事件最多消费一次。"
      ]
    ],
    "cases": [
      [
        "BreakpointPause",
        "单步放行",
        "触发暂停后核对动作、目标与条件，继续执行当前事件。"
      ],
      [
        "BreakpointSkip",
        "跳过事件",
        "跳过待执行动作，确认目标保持原有状态。"
      ],
      [
        "BreakpointTargets",
        "多断点",
        "分别开关多个组件的断点，也可全部启用或批量清空。"
      ]
    ]
  },
  "ScenarioRunner": {
    "intro": "选择来源、记录、预期动作与目标，可单独或批量检查筛选和选中联动。结果按用例展示，便于定位偏差。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "data",
        "Dataset",
        "与方案字段同名且顺序一致的本机数据集。传入前应按用户权限过滤可访问的数据。"
      ],
      [
        "initialSteps",
        "ScenarioStep[]",
        "初始化用例。每项指定来源 source、行号 index、预期动作 action 和目标 target。"
      ],
      [
        "onRun",
        "(step: ScenarioStep) => Promise<ScenarioResult>",
        "宿主按实际配置运行并对比预期，返回 passed 与 message。只验证筛选和选中，不执行增删操作。"
      ]
    ],
    "cases": [
      [
        "ScenarioFilter",
        "定向筛选",
        "用指定来源行触发筛选，验证预期的接收对象。"
      ],
      [
        "ScenarioSelect",
        "详情选中",
        "选定一条记录，核对详情组件是否接收选中动作。"
      ],
      [
        "ScenarioBatch",
        "批量回归",
        "批量运行多个用例，定位失败项并修改预期后复测。"
      ]
    ]
  },
  "VersionCompare": {
    "intro": "在配置历史中选择版本，与当前方案对照页面、布局及组件的变化。可筛选单个组件并请求恢复配置。",
    "props": [
      [
        "plan",
        "PagePlan",
        "当前页面方案，可通过 planPage 创建，或由 parsePagePlan 校验后传入。"
      ],
      [
        "selectedId",
        "string",
        "当前选中对象。page 表示页面，table 表示主表，其余为 bindings 中的稳定 id。"
      ],
      [
        "onSelect",
        "(id: string) => void",
        "选中对象变化时通知宿主，多个编辑器使用同一 selectedId 可同步定位。"
      ],
      [
        "disabled",
        "boolean",
        "禁用操作。写入权限仍应由宿主与后端校验。"
      ],
      [
        "data",
        "Dataset",
        "与方案字段同名且顺序一致的本机数据集。传入前应按用户权限过滤可访问的数据。"
      ],
      [
        "versions",
        "PlanVersion[]",
        "可比较的历史方案，每项包含稳定的 id、显示名称 label 与当时的 plan。"
      ],
      [
        "onRestore",
        "(id: string) => void",
        "确认恢复后通知宿主应用历史配置。恢复不应覆盖当前记录。"
      ]
    ],
    "cases": [
      [
        "VersionsReview",
        "版本差异",
        "切换历史记录，查看字段、动作与布局差异。"
      ],
      [
        "VersionsRestore",
        "恢复版本",
        "核对变更后确认恢复指定配置，再查看当前版本。"
      ],
      [
        "VersionsScope",
        "组件变更",
        "限定到指定组件，定位其在两个版本之间的配置变化。"
      ]
    ]
  },
  "Assistant": {
    "intro": "在当前资料中查找原文、核对来源并继续提问。默认在本机检索，提供 onAsk 后可接入自己的应答服务，支持流式更新、停止和重试。",
    "props": [
      [
        "records",
        "readonly AssistantRecord[]",
        "每条资料包含唯一字符串 id、标题 title、正文 content 和可选分类 group。默认按关键词检索，最多列出 4 条来源。资料变化后，本地结果按当前可见范围重算。"
      ],
      [
        "title / placeholder",
        "string",
        "助手名称和输入提示。默认名称为“数据助手”。"
      ],
      [
        "prompts",
        "readonly string[]",
        "最多展示 6 条建议。省略时从分类或标题提取，传空数组隐藏。"
      ],
      [
        "selectedId / onSourceSelect",
        "string / (id: string) => void",
        "同步引用的选中状态。点击引用传回资料 ID，便于打开原文或定位业务记录。"
      ],
      [
        "onAsk",
        "(question: string, request: AssistantRequest) => Promise<AssistantAnswer>",
        "自定义应答。用 request.update(text) 推送累计全文，向请求传递 request.signal 以支持中止。最终返回 content 和可选的 sourceIds，引用按 ID 匹配 records。组件只提供问题和请求控制参数，不会自动上传资料。"
      ],
      [
        "onFeedback",
        "(question: string, value: 'up' | 'down' | null) => void",
        "为已完成的回答启用评价。再次点击可撤回，回调收到 null。"
      ]
    ],
    "cases": [
      [
        "LibraryAssistant",
        "图书馆问答",
        "选择借阅、续借或自习室，点击回答下方的出处，定位到对应的服务窗口。"
      ],
      [
        "StreamAssistant",
        "流式简报",
        "用本地数据模拟分段返回。生成时可中止，开启故障模拟后重试，并对最终简报评分。"
      ],
      [
        "PolicyAssistant",
        "制度检索",
        "切换团队范围，检索同一关键词，对照不同团队的制度原文并标记已读。"
      ]
    ]
  },
  "AiWriter": {
    "intro": "将智能写作放到工单、公告或报告编辑区。选择摘要、润色或改写，核对差异后采用。默认在浏览器中按规则处理，传入 generate 即可接入应用自己的生成服务。",
    "props": [
      [
        "value / defaultValue",
        "string",
        "传入 value 控制原文，配合 onValueChange 更新。defaultValue 只用于初始化。切换记录时可按记录 ID 设置 key。"
      ],
      [
        "onValueChange",
        "(text: string) => void",
        "用户输入或采用建议后触发。只读原文不会触发写入。"
      ],
      [
        "defaultMode",
        "'summary' | 'polish' | 'rewrite'",
        "初始写作方式。摘要选取首句及关键句，润色整理标点与重复词，改写将语句整理成清单。"
      ],
      [
        "generate",
        "(task: WriterTask) => string | Promise<string>",
        "从 task 读取 text、mode 和 signal。将 signal 传给请求，用 update(累计全文) 预览流式结果，最后返回完整文本。空结果或抛错会进入可重试状态。密钥应保留在服务端。"
      ],
      [
        "onApply",
        "(text: string) => void | false",
        "手动采用时返回完整建议。同步返回 false 可阻止写入并保留待核对状态。提交前仍需校验权限和字段规则。"
      ],
      [
        "readOnly / disabled",
        "boolean",
        "readOnly 锁定原文，配合 onApply 写入独立字段。disabled 禁用编辑和生成，并中止未完成的任务。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "设置区域名称、样式类和内联样式。"
      ]
    ],
    "cases": [
      [
        "TicketWriter",
        "工单摘要",
        "从处理记录中摘取首句和关键信息，核对后填入摘要栏，原始记录保持只读。"
      ],
      [
        "NoticeWriter",
        "公告润色",
        "修改公告正文，检查标点和重复词，采用草稿后再保存，支持恢复原始内容。"
      ],
      [
        "DigestWriter",
        "流式改写",
        "按本地规则模拟分段返回，可中途停止。开启首次失败后重试，再将采用的结果插入交接单。"
      ]
    ]
  },
  "Extraction": {
    "intro": "从工单、邮件或票据中提取结构化字段，逐项校对后再确认。默认使用本地规则，传入 onExtract 可接入应用自己的模型服务。",
    "props": [
      [
        "items / onBatchConfirm",
        "readonly ExtractionSource[] / (rows: ExtractionResult[]) => string | void",
        "传入 items 开启批量模式，每条包含唯一 id、text，可选 title、confidence。用 text=\"\" 占位。按顺序提取，全部校验后一次提交 id 和 values 列表，返回错误字符串可保留草稿。"
      ],
      [
        "confidence / items[].confidence",
        "Readonly<Record<string, number>>",
        "单条或批量每条以字段 key 提供原提取值的置信度，0 至 1 表示比例，大于 1 至 100 表示百分数。修改后显示人工校正，定位仍查找原提取值。"
      ],
      [
        "text",
        "string",
        "传入原文。更换原文或字段配置会取消请求并清空旧草稿。"
      ],
      [
        "fields",
        "readonly ExtractionField[]",
        "每项包含唯一 key 和显示名 label。required 标注必填。缺失值可以人工补录。"
      ],
      [
        "fields[].aliases",
        "readonly string[]",
        "本地规则匹配字段名、标识或别名，支持冒号和等号。多项之间用逗号、分号、竖线或换行分隔。"
      ],
      [
        "fields[].pattern",
        "RegExp",
        "可选的应用内规则。优先取第一个捕获组，无捕获组时取匹配文本。仅使用可信规则。"
      ],
      [
        "onExtract",
        "(text: string, fields: readonly ExtractionField[], signal: AbortSignal) => Promise<Record<string, string>>",
        "从应用后端获取字段字典，停止时中止信号并忽略过期结果。仅保留配置的字符串字段，不在客户端保存模型密钥。"
      ],
      [
        "onConfirm / confirmLabel",
        "(values: Record<string, string>) => void / string",
        "核对后输出字段字典，默认按钮为「确认字段」。业务校验未通过时可同步返回 false 保留草稿。省略回调仅预览。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用提取、校对和确认；可自定义区域名称。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "容器类名和样式。"
      ]
    ],
    "cases": [
      [
        "ExtractionProof",
        "批量校正与原文定位",
        "批量读取两张申请，按字段定位原文并查看业务提供的置信度。补充缺失字段，校正低置信结果，确认整批后输出记录。"
      ],
      [
        "TicketExtraction",
        "工单录入",
        "切换来信，识别字段别名，补齐必填项并确认生成工单草稿。"
      ],
      [
        "ContactExtraction",
        "名片归档",
        "按自定义模式识别邮箱和分机号，修改字段后保存联系人，按邮箱更新。"
      ],
      [
        "AsyncExtraction",
        "异步提取",
        "模拟提取采购明细，体验停止、失败重试和最终核对。"
      ]
    ]
  },
  "FormulaEditor": {
    "intro": "通过列名引用数据，组合算术、逻辑与文本函数。即时检查公式、逐行预览结果，批量应用前自动校验全部记录并定位错误行。",
    "props": [
      [
        "data",
        "Dataset",
        "外部表格包含 columns、rows 和 numericColumns。每行是与列顺序对应的字符串数组。传入新数据后重新试算，不直接修改原表。"
      ],
      [
        "value / defaultValue / onChange",
        "string / string / (formula: string) => void",
        "受控公式、非受控初值与编辑回调。初值为空时可直接输入，省略时优先引用首个数值列。选中一段文字后点函数可将选段包入括号。"
      ],
      [
        "resultField",
        "string",
        "结果列名。作为预览表头并排除自身引用，实际写回由业务方处理。"
      ],
      [
        "previewSize",
        "number",
        "每页预览 1 至 10 行，默认 3 行。切换页码只影响预览范围。"
      ],
      [
        "onApply",
        "(values: string[], formula: string) => string | void | Promise<string | void>",
        "点击应用公式或按 Ctrl / ⌘ + Enter，全部成功后按原行顺序一次返回结果和公式。返回错误文案阻止成功提示，省略时只试算。"
      ],
      [
        "readOnly / disabled",
        "boolean",
        "只读模式保留试算翻页，隐藏插入与提交控件。禁用模式同时锁定输入和翻页。"
      ],
      [
        "字段与运算符",
        "[列名] / + - * / % ^ &",
        "字段名中的 ] 写成 ]]，文本用双引号包裹。% 取余，^ 乘方，& 拼接。支持 =、!=、>、>=、<、<= 比较。"
      ],
      [
        "同行计算",
        "SUM / AVG / MIN / MAX / ABS / ROUND",
        "对同一行中的多个值计算。数值遵循数据导入格式。ROUND([金额], 2) 保留两位小数，可选 0 至 12 位。"
      ],
      [
        "条件与文本",
        "IF / IFERROR / ISBLANK / AND / OR / NOT / CONCAT / LEN / TRIM",
        "条件按需计算分支。空字段参与算术或除数为零时会报错，可用 IFERROR([完成量] / [目标], 0) 提供备用值。"
      ],
      [
        "安全边界",
        "2,048 字符 · 32 层嵌套",
        "仅解析已知函数和当前表字段。不可执行脚本或访问对象属性。每个公式最多 256 个词元，每个函数最多 32 项参数。"
      ]
    ],
    "cases": [
      [
        "QuoteFormula",
        "项目报价",
        "插入字段或选中表达式后套用函数。按单价、数量、折扣率计算每项报价，应用后核对总金额。"
      ],
      [
        "StockFormula",
        "动态补货标签",
        "按库存和安全库存计算缺口，用 IF 与 CONCAT 生成文字标签。模拟入库，观察同一公式如何重新计算。"
      ],
      [
        "ReviewFormula",
        "完成率核查",
        "先预览前两行，再提交全部记录。发现后续行分母为零时自动翻页定位，可修复原表或用 IFERROR 指定备用值。"
      ]
    ]
  },
  "FieldMapper": {
    "intro": "把导入数据按目标列重新排列，核对字段、转换类型并预览输出。源表始终保持不变。",
    "props": [
      [
        "data",
        "Dataset",
        "源表包含 columns、rows、numericColumns，单元格均为字符串。"
      ],
      [
        "targets",
        "readonly MappingTarget[]",
        "以 name 指定目标列和顺序。aliases 支持源列别名，required 要求关联。未提供时沿用源列。"
      ],
      [
        "targets[].type",
        "text | number | date | boolean",
        "文本保留原样。数值支持千分位及货币前缀，日期转为 YYYY-MM-DD，布尔值统一为 true / false。"
      ],
      [
        "mapping / defaultMapping",
        "readonly FieldMapping[]",
        "按 target、source、type 指定受控或初始规则。"
      ],
      [
        "unmapped",
        "'empty' | 'preserve'",
        "默认未关联的可选列输出空值。业务页更新已有记录时使用 preserve，保留同名列原值。新增导入仍按空值处理。"
      ],
      [
        "onMappingChange",
        "(mapping: FieldMapping[]) => void",
        "切换列、转换类型、自动匹配或应用预设时触发。"
      ],
      [
        "presets / onSavePreset",
        "MappingPreset[] / (preset) => string | void",
        "每套预设包含 name、mapping。当前组件内保留新增预设，跨会话保存由调用方处理。"
      ],
      [
        "onApply",
        "(next: Dataset, mapping: FieldMapping[]) => string | void",
        "应用前检查冲突和所有行的转换结果，返回错误文字拒绝提交。未提供时仅预览。"
      ],
      [
        "readOnly / aria-label",
        "boolean / string",
        "只读保留预览和翻页。aria-label 也用作组件标题。"
      ]
    ],
    "cases": [
      [
        "ContactMapping",
        "手动补齐联系人映射",
        "姓名和邮箱自动识别。将城市关联到所在区域，试着选用重复的源列查看冲突。"
      ],
      [
        "BalanceMapping",
        "转换账单数据",
        "把日期、带货币符号的金额和是非值转成统一格式。切换类型查看校验与预览。"
      ],
      [
        "MappingLibrary",
        "保存和复用映射预设",
        "保存当前规则，再载入按仓库编号的预设，对比两种输出顺序。"
      ]
    ]
  },
  "DataQuality": {
    "intro": "按规则检查缺失、重复、格式和异常值，定位原始行。单项修改和批量修复都在对照预览确认后才提交。",
    "props": [
      [
        "data",
        "Dataset",
        "使用与导入、字段映射相同的表格数据。问题行号从 1 开始显示。"
      ],
      [
        "rules",
        "readonly QualityRule[]",
        "按 column 指定检查列。省略时检查缺失并根据列名和类型推断格式、重复及异常，传入数组时只检查指定规则。"
      ],
      [
        "required / fill / unique",
        "boolean / string / boolean",
        "非空要求、缺失填充值与唯一性。唯一列需手动填补，重复键不会直接覆盖。"
      ],
      [
        "format / min / max",
        "email | phone | date | number / number / number",
        "格式和数值边界。超限值可预览调整到边界，自动识别的统计异常只提示。"
      ],
      [
        "preserveRows",
        "boolean",
        "默认 true，保持行数和顺序。设为 false 后只允许移除整行完全相同的后续记录。"
      ],
      [
        "onSelect",
        "(rowIndex: number) => void",
        "展开问题行时返回从 0 开始的源表索引，筛选、翻页不改变索引。"
      ],
      [
        "onChange",
        "(next: Dataset) => string | void",
        "确认修复时提交新表，调用方写回 data。可返回错误文字拒绝，未提供时只读。"
      ],
      [
        "readOnly / aria-label",
        "boolean / string",
        "只读允许筛选、定位并查看原值。aria-label 也用作组件标题。"
      ]
    ],
    "cases": [
      [
        "QualityInbox",
        "定位与手动纠错",
        "选择问题查看整行，修改格式错误的邮箱，用预设值填补缺失部门。"
      ],
      [
        "BillingQuality",
        "按规则批量修复",
        "按格式或异常筛选，预览日期标准化及折扣率边界调整，再确认或取消。"
      ],
      [
        "DuplicateReview",
        "核对重复记录",
        "先保留原始行数。允许去重后，仅完全相同的行可移除，同编号的不同记录仍需核对。"
      ]
    ]
  },
  "DataImporter": {
    "intro": "本地解析文件或粘贴的表格，映射到业务字段，检查并修正异常，在最终确认时把完整数据与新增批次交给宿主。",
    "props": [
      [
        "data / targets",
        "Dataset / MappingTarget[]",
        "默认追加到 data。未配置 targets 时沿用已有表头或自动识别新表。可配置 name、aliases、type 和 required。"
      ],
      [
        "defaultText",
        "string",
        "给出初始粘贴文本。JSON 需要是扁平行对象数组，CSV 和 TSV 使用首行表头。文件上限 5 MiB、5 万行、80 列、50 万单元格。"
      ],
      [
        "XLSX 工作表",
        "本地解析",
        "选择可见工作表，一次导入一张。仅使用缓存公式结果，不执行公式、宏和外部链接。暂不读取旧版 XLS、加密工作簿或自定义显示格式。"
      ],
      [
        "rules",
        "QualityRule[]",
        "检查指定列的必填、重复、格式和数值范围。配置的规则错误需在导入前修正，自动推断的建议可跳过。"
      ],
      [
        "validate",
        "(next: Dataset, incoming: Dataset) => string | void",
        "核对与提交时校验整表和本批次，可返回错误文字阻止写入。跨批次唯一性由宿主校验。"
      ],
      [
        "onImport",
        "(next, incoming) => void | string | Promise<void | string>",
        "确认后触发。宿主更新数据，返回错误文字或抛出异常保留当前批次。未提供时只允许预览。"
      ],
      [
        "allowReplace / disabled / busy",
        "boolean",
        "默认只追加。允许替换后仍需用户勾选并确认。禁用和处理中锁定操作。"
      ]
    ],
    "cases": [
      [
        "ImportRoster",
        "增量导入花名册",
        "匹配英文表头和中文字段，追加到现有表，校验工号是否已存在。"
      ],
      [
        "ImportStock",
        "库存纠错与替换",
        "修正负库存后再核对，选择追加或替换，确认前不更改原表。"
      ],
      [
        "ImportSurvey",
        "导入多表工作簿",
        "从 Excel 选择可见工作表，也可导入 CSV、TSV 或 JSON。支持从剪贴板粘贴。"
      ]
    ]
  },
  "DataExporter": {
    "intro": "按全部、筛选结果或已选记录预览和导出。调整列顺序、文件名与格式，直接在本机生成文件。",
    "props": [
      [
        "data / columns",
        "Dataset / readonly string[]",
        "数据源和允许导出的列，按传入顺序初始化。传空数组不可导出。宿主应先移除无权访问的数据。"
      ],
      [
        "filtered / selected",
        "readonly number[]",
        "相对 data.rows 的零起始行号，保留传入顺序、去重并跳过无效项。空数组不会回退为全量。"
      ],
      [
        "defaultRange",
        "'all' | 'filtered' | 'selected'",
        "配置 filtered 时默认筛选结果，否则全部。可指定已选记录。"
      ],
      [
        "defaultFormat / filename",
        "'csv' | 'tsv' | 'json' | 'xlsx' / string",
        "默认 CSV，自动补扩展名。CSV 和 TSV 写入 UTF-8 BOM，将潜在公式转为文本。Excel 写入单个工作表。"
      ],
      [
        "onExport",
        "(data: Dataset, format: string) => void",
        "生成并发起下载后回传本次选取的子集和格式，不包含被排除的字段。"
      ],
      [
        "disabled / busy",
        "boolean",
        "禁用和处理中锁定配置。分批生成大文件时可取消下载。"
      ]
    ],
    "cases": [
      [
        "ExportOrders",
        "筛选订单导出",
        "联动外部筛选，仅导出当前范围，调整导出顺序，生成 CSV 或 Excel。"
      ],
      [
        "ExportAttendance",
        "按选中成员导出",
        "切换勾选名单，同步导出数量；清空选择后停止导出。"
      ],
      [
        "ExportArchive",
        "限定字段与 JSON 归档",
        "只提供允许导出的列，保留编号前导零，生成 JSON 或 TSV。"
      ]
    ]
  },
  "Layout": {
    "intro": "为页面划分页头、侧栏、正文与页脚。需要在窄屏留出阅读空间时，可让用户收起侧栏。",
    "props": [
      [
        "header / footer / children",
        "ReactNode",
        "页头、页脚和正文。未提供的区域不占空间。"
      ],
      [
        "sidebar / sidebarLabel",
        "ReactNode / string",
        "侧栏内容与可访问名称，默认名称为「侧栏」。"
      ],
      [
        "side / sidebarWidth",
        "left | right / number",
        "默认左侧 120px，最多占容器宽度的 44%。"
      ],
      [
        "collapsible / bordered",
        "boolean",
        "是否可折叠、是否带边框。默认仅开启边框。"
      ],
      [
        "collapsed / defaultCollapsed",
        "boolean",
        "受控或初始收起状态，默认展开。"
      ],
      [
        "onCollapsedChange",
        "(collapsed: boolean) => void",
        "点击侧栏按钮时返回新的收起状态。"
      ],
      [
        "secondarySidebar / secondaryLabel / secondaryWidth",
        "ReactNode / string / number",
        "在主侧栏内侧显示二级导航，可独立折叠。"
      ],
      [
        "collapseBelow",
        "number",
        "布局容器宽度低于指定像素数时临时折叠非受控侧栏，变宽时恢复。"
      ],
      [
        "storageKey",
        "string",
        "提供键后，手动收起的偏好保存在本地。只保存折叠状态。"
      ]
    ],
    "cases": [
      [
        "MailLayout",
        "收件箱",
        "切换信件并标为已读，收起侧栏专注阅读。"
      ],
      [
        "StudioLayout",
        "插画工作室",
        "展开右侧工具，在暖阳、晚霞和月色间切换。"
      ],
      [
        "GuideLayout",
        "场馆导览",
        "切换楼层，把感兴趣的展厅加入路线。"
      ],
      [
        "WorkspaceShell",
        "两级工作区导航",
        "联动栏目和页面，缩窄容器后自动折叠，恢复桌面布局偏好。"
      ]
    ]
  },
  "Flex": {
    "intro": "按主轴排列内容，组合 FlexItem 控制各项的伸缩、顺序与对齐。需要换行动画时开启 animated。",
    "props": [
      [
        "direction / wrap",
        "CSS flex-direction / flex-wrap | boolean",
        "默认横向、不换行。wrap 为 true 时允许换行。"
      ],
      [
        "justify / align / alignContent",
        "CSS 对齐值",
        "分别设置主轴、交叉轴和多行内容的对齐。"
      ],
      [
        "gap",
        "number | string",
        "项目间距，数字单位为 px，也可以分别指定行距和列距。"
      ],
      [
        "animated",
        "boolean",
        "开启子项换位动画，默认关闭。"
      ],
      [
        "FlexItem.grow / shrink",
        "number",
        "放大或收缩系数。"
      ],
      [
        "FlexItem.basis / order / align",
        "CSS 值",
        "单项初始尺寸、视觉顺序与交叉轴对齐。"
      ]
    ],
    "cases": [
      [
        "ShelfFlex",
        "唱片架",
        "切换排列方向，再点选一张唱片。"
      ],
      [
        "PlanFlex",
        "时间分配",
        "调整各项时长，观察每块空间如何重新分配。"
      ],
      [
        "TeamFlex",
        "分组名单",
        "切换整行对齐方式，指定领队并查看成员换位。"
      ]
    ]
  },
  "DragLayout": {
    "intro": "握住卡片标题，将模块拖到新位置。轻点或按空格拾起后，也能用方向键选择落点，按 Esc 取消。",
    "props": [
      [
        "items / onChange",
        "readonly T[] / (items: T[]) => void",
        "用唯一键标记卡片。放下后接收新的排列，取消时保留原顺序。"
      ],
      [
        "rowKey / rowLabel",
        "(item: T) => Key / (item: T) => string",
        "稳定标识与卡片手柄的可读标题。"
      ],
      [
        "renderItem",
        "(item: T, index: number) => ReactNode",
        "渲染卡片正文，正文内可放按钮等独立控件。"
      ],
      [
        "columns / minColumnWidth",
        "number",
        "默认最多 3 列，最小列宽 120px。随容器宽度自动换行。"
      ],
      [
        "span / gap",
        "(item: T) => number / number",
        "跨列数和卡片间距，默认间距 12px。"
      ],
      [
        "animated / disabled / empty",
        "boolean / boolean / ReactNode",
        "重排动画、锁定布局和空状态。"
      ]
    ],
    "cases": [
      [
        "BirdStation",
        "候鸟观察站",
        "布置观测台，调整巡护任务与日期，绘制路线并导出观察简报。"
      ],
      [
        "TideLayout",
        "潮汐仪表盘",
        "拖动观测卡片，切换网格密度并还原布局。"
      ],
      [
        "StampLayout",
        "旅行邮票册",
        "调整城市邮票的排布，选择一枚放大为主图。"
      ],
      [
        "KitchenLayout",
        "咖啡操作台",
        "添加或收起手冲工具，排好顺序后锁定台面。"
      ]
    ]
  },
  "Resizable": {
    "intro": "拖动边缘或右下角调整容器大小，用宽高限制、步长和固定比例控制调整范围。聚焦手柄后也能使用方向键。",
    "props": [
      [
        "size / defaultSize",
        "ResizeSize",
        "受控或初始宽高，单位为像素，默认 280 × 180。"
      ],
      [
        "onChange",
        "(size: ResizeSize) => void",
        "接收包含 width 和 height 的尺寸对象。"
      ],
      [
        "axis / step",
        "x | y | both / number",
        "默认双轴，步长 1px。按住 Shift 用方向键加速。"
      ],
      [
        "minWidth / minHeight",
        "number",
        "最小宽高，默认为 100 和 80。"
      ],
      [
        "maxWidth / maxHeight",
        "number",
        "最大尺寸，宽度受可用空间限制，高度默认上限 640。"
      ],
      [
        "aspectRatio",
        "number",
        "宽度与高度的比值。省略时可独立调整。"
      ],
      [
        "showSize / animated / disabled",
        "boolean",
        "显示尺寸、过渡动画与锁定。"
      ]
    ],
    "cases": [
      [
        "FrameResize",
        "山景取景框",
        "切换取景比例，拖动角标观察画面裁切。"
      ],
      [
        "NewsResize",
        "响应式专栏",
        "拉宽阅读区，观察图文重排与断点变化。"
      ],
      [
        "LabelResize",
        "包装标签",
        "按网格调整标签尺寸，保存样张或恢复上次规格。"
      ]
    ]
  },
  "Splitter": {
    "intro": "用可拖动的分隔条调整相邻两个面板的空间。支持方向键微调、Home 和 End 到边界、双击或 Enter 还原。",
    "props": [
      [
        "children",
        "ReactNode",
        "两个相邻面板。上下布局时请设置容器高度。"
      ],
      [
        "direction",
        "horizontal | vertical",
        "默认左右排列，vertical 为上下排列。"
      ],
      [
        "value / defaultValue",
        "number",
        "前面板的受控或初始百分比，默认 50。"
      ],
      [
        "min / max",
        "number",
        "前面板比例上下限，默认 10 到 90。"
      ],
      [
        "onChange",
        "(value: number) => void",
        "返回约束范围内的新比例。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "锁定比例或为分隔条命名。"
      ]
    ],
    "cases": [
      [
        "PhotoSplitter",
        "取景工作室",
        "拖动分隔条，对比原图和滤镜的色调。"
      ],
      [
        "ManuscriptSplitter",
        "双栏手稿",
        "边写边预览，试试锁定分栏比例。"
      ],
      [
        "ScoreSplitter",
        "乐谱排练",
        "上下调整乐谱与歌词的高度，再切换小节。"
      ]
    ]
  },
  "Scrollbar": {
    "intro": "保留原生滚动手势和键盘行为，为溢出内容提供可拖动的滑块。内容或容器尺寸变化时自动更新滑块位置和长度。",
    "props": [
      [
        "height",
        "number | string",
        "滚动区高度，默认 200px。百分比需要父级具有明确高度。"
      ],
      [
        "axis",
        "vertical | horizontal | both",
        "默认纵向滚动，可切换为横向或双轴。"
      ],
      [
        "ref / onScroll",
        "Ref<HTMLDivElement> / UIEventHandler",
        "引用与滚动事件指向内部原生滚动区。"
      ],
      [
        "aria-label",
        "string",
        "为可聚焦的滚动区域命名。"
      ],
      [
        "className / style",
        "string / CSSProperties",
        "控制外层容器的样式。"
      ]
    ],
    "cases": [
      [
        "ArchiveScroll",
        "唱片收藏",
        "滚动查找唱片，收藏或跳到目录末尾。"
      ],
      [
        "FilmScroll",
        "胶片长卷",
        "横向浏览缩略图，切换喜爱的画面。"
      ],
      [
        "LogScroll",
        "观测日志",
        "双向查看观测数据，追加一行并定位新记录。"
      ]
    ]
  },
  "Divider": {
    "intro": "在内容组之间设置分隔。水平分割线可加标题，垂直分割线适合并列信息。",
    "props": [
      [
        "orientation",
        "'horizontal' | 'vertical'",
        "默认水平。垂直时不显示标题，使用 style.height 设高度。"
      ],
      [
        "variant",
        "'solid' | 'dashed' | 'dotted'",
        "实线、虚线与点线。"
      ],
      [
        "children / align",
        "ReactNode / 'start' | 'center' | 'end'",
        "水平线中间的内容与对齐方式，默认居中。"
      ],
      [
        "spacing",
        "number",
        "线两侧外间距的像素值，默认 0。"
      ]
    ],
    "cases": [
      [
        "ChapterDivider",
        "章节导读",
        "切换章节，调整分割线标题的对齐方式"
      ],
      [
        "ChatDivider",
        "会话分界",
        "模拟收到新消息，标记未读分界"
      ],
      [
        "CompareDivider",
        "晨昏对照",
        "拖动滑块改变两幅风景的分界"
      ]
    ]
  },
  "Space": {
    "intro": "为一组元素设置间距、方向和对齐方式。横向默认自动换行，可开启动画观察重新排列的过程。",
    "props": [
      [
        "size",
        "SpaceSize | [SpaceSize, SpaceSize]",
        "xs 至 xl 对应 4、8、12、16、24 px，也可传数字或 [行距, 列距]。默认 sm。"
      ],
      [
        "direction",
        "'horizontal' | 'vertical'",
        "水平或垂直排列，默认水平。"
      ],
      [
        "align",
        "'start' | 'center' | 'end' | 'baseline' | 'stretch'",
        "交叉轴对齐方式。"
      ],
      [
        "justify",
        "start / center / end / space-between / space-around / space-evenly",
        "设置主轴对齐方式。"
      ],
      [
        "wrap / animated",
        "boolean",
        "是否换行及是否为元素换位添加动画，动效默认关闭。"
      ]
    ],
    "cases": [
      [
        "ToolSpace",
        "编辑工具栏",
        "移动工具栏并切换文字格式"
      ],
      [
        "LabelSpace",
        "兴趣画布",
        "选取兴趣，拖动滑块调整标签间距"
      ],
      [
        "QueueSpace",
        "观影队列",
        "变换排列方向，将影片移到队首"
      ]
    ]
  },
  "Grid": {
    "intro": "按容器宽度分配网格列数，用 GridItem 设置跨列。可用于卡片画廊、仪表盘和自适应表单。",
    "props": [
      [
        "columns",
        "number | { base, sm?, md?, lg? }",
        "列数为 1 至 24，默认 2。sm、md、lg 分别从容器宽 320、560、800 px 起生效。"
      ],
      [
        "GridItem.span",
        "GridColumns",
        "默认占 1 列，支持相同的断点对象，不超过可用列数。"
      ],
      [
        "gap",
        "SpaceSize | [SpaceSize, SpaceSize]",
        "支持间距档位、像素或 [行距, 列距]，默认 md。"
      ],
      [
        "align",
        "start / center / end / baseline / stretch",
        "单元格内垂直对齐方式，默认拉伸。"
      ],
      [
        "animated",
        "boolean",
        "元素换位时平滑移动，默认关闭。"
      ]
    ],
    "cases": [
      [
        "ExhibitGrid",
        "纸上画廊",
        "调整画廊列数，挑选喜欢的版画"
      ],
      [
        "DeskGrid",
        "专注面板",
        "选择星期，将关注的项目展开为整行"
      ],
      [
        "ViewportGrid",
        "容器实验室",
        "改变容器宽度，观察分栏与跨列"
      ]
    ]
  },
  "Form": {
    "intro": "用 FormField 关联标签与校验提示。试试动态增加明细、联动字段、异步校验和分步提交。",
    "props": [
      [
        "steps / FormStep.index",
        "readonly string[] / number",
        "传入步骤标题，每步内容放在 FormStep 中，序号从 0 开始。保留各步输入，前进检查当前步，提交复查所有步骤。"
      ],
      [
        "submitLabel / hideActions",
        "string / boolean",
        "分步模式的提交按钮文案。隐藏内置按钮后可用关联表单的提交按钮前进。"
      ],
      [
        "onStepChange",
        "(index: number) => void",
        "前进、返回或重置导致步骤变化时触发。"
      ],
      [
        "onStepValidate",
        "(index: number, form: HTMLFormElement) => boolean",
        "前进和提交前检查外部受控数据，返回 false 即停留在当前步。"
      ],
      [
        "FormList",
        "name / label / renderItem",
        "动态增删、排序同类字段。renderItem 接收 { name, index, key }，用 name + \".email\" 生成 contacts[0].email 等路径，key 随成员移动。"
      ],
      [
        "FormList.initialCount / min / max / addLabel",
        "number / number / number / string",
        "默认显示一行，最少零行，最多不限。可设置添加按钮文案。重置恢复初始行数和初值。"
      ],
      [
        "FormWhen",
        "name / is",
        "is 是匹配的字符串或 (value, data) => boolean。未命中的字段卸载，不校验也不提交。"
      ],
      [
        "validateAsync",
        "(data: FormData, signal: AbortSignal) => Promise<FormErrors>",
        "同步校验通过后执行，返回以字段全名为键的错误对象。修改、返回或重置会取消请求。"
      ],
      [
        "onValuesChange",
        "(values: FormValues, data: FormData) => void",
        "编辑、增删、重置时读取嵌套值和原始数据。受控字段由调用方更新。"
      ],
      [
        "formValues",
        "(data: FormData) => FormValues",
        "按点号和方括号路径组织对象与数组，保留文件和重复字段。名称末尾加 [] 可让单个值也返回数组。"
      ],
      [
        "layout",
        "'vertical' | 'horizontal'",
        "默认上下排列，横排在窄容器内自动转为上下排列。"
      ],
      [
        "FormField",
        "name / label / required / hint",
        "每个字段包裹一个可接收 id、name 和 ARIA 属性的控件。"
      ],
      [
        "validate",
        "(data: FormData) => Record<string, string | undefined>",
        "按字段名返回附加错误，可用于跨字段校验。"
      ],
      [
        "onFinish",
        "(data: FormData, values: FormValues, form: HTMLFormElement) => void",
        "最终校验通过后触发，同时取得原生数据、嵌套结构和表单元素。"
      ],
      [
        "focusFirstError",
        "boolean",
        "默认将焦点移到第一个无效字段。"
      ],
      [
        "onReset",
        "FormEventHandler<HTMLFormElement>",
        "监听表单重置，受控值请同步恢复。"
      ],
      [
        "draftKey / draftFields",
        "string / string[]",
        "在当前标签页按草稿键保存。建议按账号、表单和记录 ID 区分，并用 draftFields 限定可保存的字段。默认排除文件、密码、验证码及隐藏值。"
      ],
      [
        "autoSave",
        "boolean | number",
        "设置 draftKey 后开启，停止编辑 700 ms 保存，或指定防抖毫秒数。恢复和清除均需主动操作。"
      ],
      [
        "onDraftSave / onDraftRestore",
        "(values: Record<string, string[]>) => void",
        "按字段名回传字符串数组。受控表单在恢复时同步状态。隐藏值仅在明确列出字段并提供恢复回调时参与。"
      ],
      [
        "readOnly / showChanges",
        "boolean",
        "只读时锁定原生控件并隐藏操作区。修改对比以初始值为基线，列出字段名及修改前后的内容。"
      ],
      [
        "FormSection",
        "title / description / children",
        "用标题和说明分区，共享父表单的校验、草稿和提交。"
      ]
    ],
    "cases": [
      [
        "WorkshopForm",
        "工坊报名",
        "填写昵称、挑选时段，领取体验券"
      ],
      [
        "ProfileForm",
        "作者资料",
        "校验笔名，预览并还原作者介绍"
      ],
      [
        "RouteForm",
        "骑行计划",
        "检查起终点是否相同，生成骑行路线"
      ],
      [
        "ResidencyForm",
        "分步申请",
        "填写驻留计划，回看资料并确认申请"
      ],
      [
        "CrewForm",
        "动态成员",
        "增删、排序摄影小组成员，检查重复姓名"
      ],
      [
        "DeliveryForm",
        "字段联动",
        "切换配送方式，按需填写取件或寄送信息"
      ],
      [
        "HandleForm",
        "异步校验",
        "模拟检查短地址可用性，修改后取消过期校验"
      ],
      [
        "BudgetForm",
        "嵌套数据",
        "试算印刷费用，按项目和印刷参数分组提交"
      ],
      [
        "FormDraftReview",
        "草稿与修改对比",
        "修改申请后自动保存，刷新页面再恢复。支持手动保存、清除与逐项对比。"
      ],
      [
        "FormReadSections",
        "分区与只读审阅",
        "切换填写和审阅状态，分区核对信息，保留编辑结果。"
      ]
    ]
  },
  "FilterBuilder": {
    "intro": "按字段类型选择运算符，用“且”要求全部满足，用“或”匹配任一条件。嵌套条件组可独立切换逻辑，筛选结果随编辑更新。",
    "props": [
      [
        "fields",
        "readonly FilterField[]",
        "每项含唯一 key、显示名 label 和 type。text 为文本，number 为数值，date 为日期，enum 为枚举。枚举可传 options 字符串数组，无选项时可自行输入。"
      ],
      [
        "value / defaultValue",
        "FilterGroup",
        "受控条件树或非受控初值。logic 取 and 或 or，rules 可混合 FilterRule 和 FilterGroup。空树显示全部记录。"
      ],
      [
        "onChange",
        "(next: FilterGroup) => void",
        "增删、改值和切换逻辑时返回新树，含未填完的条件。受控时将它回传给 value。"
      ],
      [
        "disabled / maxDepth",
        "boolean / number",
        "禁用编辑或限制新增分组层级。根组为第 1 层，默认最多 4 层。条件与子组合计最多 64 项。"
      ],
      [
        "FilterRule",
        "{ field, operator, value? }",
        "field 对应字段 key。等于、不等于使用 eq、ne。empty、notEmpty 不带 value。文本支持 contains、notContains、startsWith、endsWith，忽略大小写。"
      ],
      [
        "filterOperators(type)",
        "readonly FilterOperator[]",
        "数值和日期还支持 gt、gte、lt、lte、between。区间传含两端的有序值对，日期用 YYYY-MM-DD。枚举 in、notIn 传字符串数组。"
      ],
      [
        "compileFilter(group, fields)",
        "(row) => boolean",
        "先编译再交给 rows.filter。忽略未填完整的条件及空组。空白值只匹配 empty，不参与比较。"
      ],
      [
        "matchesFilter(row, group, fields)",
        "boolean",
        "判断单条记录是否匹配。按字段 key 读取对象自身属性。"
      ],
      [
        "isFilterRuleComplete(rule, fields)",
        "boolean",
        "检查单条条件的值、类型和运算符是否完整有效。"
      ],
      [
        "parseFilterGroup(input, fields)",
        "FilterGroup",
        "保存或载入外部 JSON 对象时严格校验整棵树。未知字段、多余属性、无效值、空子组和超限嵌套会抛出错误。"
      ],
      [
        "FilterRule.value · 字段比较",
        "{ field: string }",
        "从当前行读取另一同类型字段。支持文本、枚举、数值与日期，任一侧为空时不匹配。"
      ],
      [
        "FilterRule.value · 相对日期",
        "{ relative: number }",
        "按本地今天偏移整数天，-7 表示七天前，0 表示今天。比较时按日历日计算，可组合上下界。"
      ],
      [
        "variables / FilterRule.value",
        "Record<string, string | number> / { variable: string }",
        "注入当前用户、额度等变量。保存表达式时仅保存引用，变量变化后重新编译即可。字段、相对日期和变量用于单值运算符。"
      ],
      [
        "compileFilter / parseFilterGroup",
        "(group, fields, { variables?, today? })",
        "传入和界面一致的变量。today 可指定 YYYY-MM-DD 作为相对日期基准。解析时拒绝未知变量、跨类型或自引用字段。"
      ],
      [
        "viewManager",
        "boolean | { views?, defaultViews?, onChange? }",
        "以 { name, value: FilterGroup } 保存、切换、覆盖和删除命名筛选视图。保存前严格校验，默认仅在本次挂载内保存。"
      ]
    ],
    "cases": [
      [
        "OrderConditions",
        "多字段订单筛选",
        "组合状态多选和金额门槛，排序查看匹配订单与金额合计。"
      ],
      [
        "NestedAudience",
        "且或嵌套分群",
        "在会员中筛选高频或高消费顾客，折叠子组并切换逻辑查看名单。"
      ],
      [
        "BookingWindow",
        "日期与数值区间",
        "在日历上选择起止日期，再按余位区间查找可预约场次。"
      ],
      [
        "MissingDetails",
        "空值与文本匹配",
        "查找缺少负责人的资料或指定前缀的文件，现场补全并重新匹配。"
      ],
      [
        "SavedFilters",
        "保存与恢复方案",
        "编辑库存预警，校验并保存方案，随时恢复已保存的条件。"
      ],
      [
        "FilterOperands",
        "交付风险监测",
        "比较实际与计划用时，搭配相对日期和可变的负责人，实时筛出需要跟进的项目。"
      ],
      [
        "FilterWorkspaces",
        "切换团队筛选视图",
        "切换两组预置条件，修改并另存、覆盖或删除命名视图。"
      ]
    ]
  },
  "CronEditor": {
    "intro": "用可视化控件配置重复周期，也可直接修改五段式 Cron 表达式。预览中文说明及本地时间下的执行日期，及时发现无效配置。",
    "props": [
      [
        "value / defaultValue",
        "string",
        "受控表达式或非受控初值，默认 0 9 * * 1-5，即工作日上午九点。最多 256 字符。"
      ],
      [
        "onChange",
        "(expression: string) => void",
        "可视化设置与直接编辑都会返回当前文本，包含尚未完成的输入。保存前可使用 parseCron 校验。"
      ],
      [
        "五段格式",
        "分 时 日 月 星期",
        "依次为 0–59、0–23、1–31、1–12、0–7，0 和 7 都表示周日。支持 *、逗号、范围和步长。日期与星期均非 * 时满足任一项即可。"
      ],
      [
        "from / previewCount",
        "Date / number",
        "从指定时刻之后开始预览，默认使用设备当前时间。显示 1 至 10 次，默认 3 次。夏令时跳过不存在的时刻，重复时刻只取第一次。"
      ],
      [
        "disabled / name / form",
        "boolean / string / string",
        "禁用操作，或通过名称和表单标识参与原生提交。表达式错误时阻止提交。"
      ],
      [
        "parseCron(expression)",
        "(expression: string) => CronRule",
        "解析各段的可用数值。格式不正确、范围越界或没有合法月日时抛出错误。"
      ],
      [
        "describeCron(value)",
        "(value: string | CronRule) => string",
        "生成中文周期说明。分钟步长每小时重新从起始分钟计数。"
      ],
      [
        "nextCronDates(value, from?, count?)",
        "(value: string | CronRule, from?: Date, count?: number) => Date[]",
        "返回晚于起点的本地执行时间，最多 10 项。该组件只配置和预览计划，不会创建后台任务。"
      ]
    ],
    "cases": [
      [
        "ReportCron",
        "工作日简报",
        "选择发送星期与时间，校验后保存表达式，继续编辑或恢复上次设置。"
      ],
      [
        "BackupCron",
        "备份窗口",
        "切换等间隔和限定时段的备份规则，对照未来五次执行时间。"
      ],
      [
        "BillingCron",
        "对账周期",
        "比较每月月底和闰日规则，调整预览起点，验证不可能的日期。"
      ]
    ]
  },
  "InlineEdit": {
    "intro": "点击文字就地修改。单行按 Enter 保存，多行按 Ctrl 或 ⌘ 加 Enter 保存，Esc 取消。校验或保存失败会保留草稿，方便修正后重试。",
    "props": [
      [
        "value / defaultValue",
        "string",
        "已保存的受控值或初始值。输入草稿不会改变已提交内容。"
      ],
      [
        "onChange / onCancel",
        "(value: string) => void / () => void",
        "仅在值改变且保存成功后触发 onChange。取消按钮或 Esc 触发 onCancel。"
      ],
      [
        "validate",
        "(value: string) => string | undefined",
        "保存前同步校验，返回提示文字阻止保存。返回 undefined 表示通过。"
      ],
      [
        "save",
        "(value: string, signal: AbortSignal) => void | Promise<void>",
        "可选保存函数。拒绝时显示错误并保留草稿。取消、禁用或卸载会中止信号，忽略迟到的结果。"
      ],
      [
        "multiline / rows",
        "boolean / number",
        "多行模式可直接回车换行，默认显示 3 行。"
      ],
      [
        "required / maxLength",
        "boolean / number",
        "必填时拒绝纯空白。可限制字符数并显示当前字数。"
      ],
      [
        "placeholder / disabled",
        "string / boolean",
        "空值提示默认“点击填写”。禁用时保留已保存值。"
      ],
      [
        "aria-label / aria-labelledby",
        "string",
        "为编辑器提供可访问名称，如“项目名称”。"
      ],
      [
        "name / form",
        "string",
        "用隐藏字段提交已保存值，表单重置时放弃草稿并恢复非受控初值。"
      ]
    ],
    "cases": [
      [
        "RenameProject",
        "就地重命名",
        "修改项目标题，查看受控值和上一次命名，支持撤销。"
      ],
      [
        "DeliveryMemo",
        "多行送货备注",
        "输入多行交付要求，查看字数，试用快捷键保存与取消。"
      ],
      [
        "SaveAlias",
        "异步保存与重试",
        "模拟别名查重、网络失败和重试，保存期间可取消。"
      ],
      [
        "QuickPrices",
        "单价校验与联动",
        "直接修改报价单中的单价，通过校验后重新计算总额。"
      ]
    ]
  },
  "NumberKeyboard": {
    "intro": "用触屏按键或实体键盘录入整数。长按退格连续删除，确认时检查有效范围。",
    "props": [
      [
        "mode",
        "integer | decimal | amount",
        "默认 integer。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "value / defaultValue",
        "string",
        "传字符串保留编辑中的小数点、负号与末尾零。支持受控值或非受控初值。"
      ],
      [
        "onChange / onConfirm",
        "(value: string) => void",
        "编辑时返回草稿，确认通过后返回规范字符串。输入框中按 Enter 确认，Esc 清空。"
      ],
      [
        "allowNegative / precision",
        "boolean / number",
        "按需开启正负切换。整数不允许小数，小数默认最多 4 位，金额默认 2 位并在确认时补零，精度最多 10 位。"
      ],
      [
        "min / max / maxLength",
        "number",
        "限制最小值、最大值和整数位数。默认最多 12 位整数，超范围不触发确认。"
      ],
      [
        "label / unit / confirmLabel",
        "string",
        "输入标签、单位与确认按钮文案。金额模式未指定单位时显示人民币符号。"
      ],
      [
        "disabled / required",
        "boolean",
        "禁用整个键盘或要求所在表单必填。"
      ],
      [
        "id / name / form / className",
        "string",
        "关联标签、原生表单及字段名称，设置键盘容器样式。"
      ]
    ],
    "cases": [
      [
        "InventoryKeyboard",
        "库存盘点",
        "输入实盘数量，计算并确认库存差额。"
      ],
      [
        "WeightKeyboard",
        "净重称量",
        "按三位小数调整重量，实时预览校准结果。"
      ],
      [
        "CheckoutKeyboard",
        "收款找零",
        "快捷填入常用金额，核对实收和找零。"
      ]
    ]
  },
  "Input": {
    "intro": "输入框可以驱动搜索、校验和即时反馈。体验输入、清空、纠错和提交时的不同状态。",
    "props": [
      [
        "mode",
        "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
        "默认 text。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "value / defaultValue",
        "string | number",
        "value 配合 onChange 持续更新，defaultValue 只指定初始值。"
      ],
      [
        "type",
        "text | search | password 等",
        "透传原生输入类型。根据内容选择合适的键盘和自动填充方式。"
      ],
      [
        "required / maxLength",
        "boolean / number",
        "限制必填和长度，提交前另外检查纯空白输入。"
      ],
      [
        "aria-invalid / aria-describedby",
        "boolean / string",
        "校验失败时标记输入框，并关联提示文字的 id。"
      ],
      [
        "onChange",
        "ChangeEventHandler<HTMLInputElement>",
        "通过事件的 currentTarget.value 读取内容。"
      ],
      [
        "visible / defaultVisible",
        "boolean",
        "控制是否明文显示，默认隐藏。"
      ],
      [
        "onVisibleChange",
        "(visible: boolean) => void",
        "用户切换可见性时触发。"
      ],
      [
        "revealable / capsLockHint",
        "boolean",
        "显示查看按钮和大写锁定提示，默认均开启。"
      ],
      [
        "autoComplete",
        "string",
        "按用途指定 current-password 或 new-password。"
      ],
      [
        "onSearch",
        "(value: string) => void",
        "回车或按钮触发，返回原始文本。未提供时可提交外层表单。"
      ],
      [
        "clearable / onClear",
        "boolean / () => void",
        "默认支持清空，可监听清空操作。"
      ],
      [
        "loading",
        "boolean",
        "显示查询中状态。"
      ],
      [
        "disabled / readOnly",
        "boolean",
        "禁用或设为只读。"
      ],
      [
        "rows",
        "number",
        "初始行数，默认 3 行。"
      ],
      [
        "autoSize / maxRows",
        "boolean / number",
        "开启自适应后，超过上限时在框内滚动。默认上限 8 行。"
      ],
      [
        "showCount / maxLength",
        "boolean / number",
        "显示计数或限制长度，按 UTF-16 码元计数。"
      ],
      [
        "length",
        "number",
        "格数为 1 至 8，默认 6。"
      ],
      [
        "mask",
        "boolean",
        "开启后隐藏数字。"
      ],
      [
        "onComplete",
        "(digits: string) => void",
        "输入达到指定长度时返回完整数字串。"
      ],
      [
        "children",
        "ReactNode",
        "依次放入 Input、Select 和 Button，每个控件保留各自的事件与表单字段。"
      ],
      [
        "before / after",
        "ReactNode",
        "输入组前后的文字、图标或单位。"
      ],
      [
        "direction",
        "horizontal | vertical",
        "默认横向拼接，窄空间可改为纵向。"
      ],
      [
        "disabled",
        "boolean",
        "通过 fieldset 禁用整组表单控件。"
      ],
      [
        "ref",
        "Ref<HTMLFieldSetElement>",
        "指向原生字段集，支持其余 fieldset 属性。"
      ],
      [
        "maxCount / maxLength",
        "number",
        "最多标签数和单个标签的最大字符数，超限时保留待修正文本。"
      ],
      [
        "clearable / disabled",
        "boolean",
        "默认允许一键清空，可禁用整个输入区。"
      ],
      [
        "placeholder",
        "string",
        "输入区为空时的提示。"
      ],
      [
        "name / form",
        "string",
        "每个已确认标签提交一个同名字段，草稿不提交。"
      ],
      [
        "options",
        "readonly (string | MentionOption)[]",
        "字符串或选项对象，可附带名称、图标、说明和禁用状态。"
      ],
      [
        "prefix",
        "string",
        "唤起提示的前缀，默认为 @。"
      ],
      [
        "onSelect",
        "(value: string, prefix: string) => void",
        "点击或按 Enter 选择候选项后通知。"
      ],
      [
        "rows / maxLength",
        "number",
        "指定行数或限制文本长度。"
      ],
      [
        "readOnly / disabled",
        "boolean",
        "只读与禁用状态下不打开建议。"
      ],
      [
        "onChange / onSelect",
        "(value: string) => void",
        "输入和选择都会触发 onChange，选中建议时还会触发 onSelect。"
      ],
      [
        "filter",
        "boolean",
        "默认按值、名称和描述匹配。接入远程结果时可关闭本地过滤。"
      ],
      [
        "loading / disabled",
        "boolean",
        "等待建议或禁用输入。"
      ],
      [
        "emptyText",
        "string",
        "没有匹配项时的提示文字。"
      ]
    ],
    "cases": [
      [
        "MemberSearch",
        "成员搜索",
        "按姓名或职位查找并选择"
      ],
      [
        "WorkspaceName",
        "表单校验",
        "清空名称，失焦后尝试修正"
      ],
      [
        "PasswordField",
        "密码强度",
        "查看规则，切换密码显隐"
      ],
      [
        "VaultPassword",
        "手记解锁",
        "短暂查看练习口令，再解锁手记"
      ],
      [
        "CreatePassword",
        "口令检查",
        "边输入边核对规则，完成练习"
      ],
      [
        "ConfirmPassword",
        "二次确认",
        "检查两次输入是否相同"
      ],
      [
        "LibrarySearch",
        "书架检索",
        "查找书名并收藏喜欢的书"
      ],
      [
        "PlaceSearch",
        "地点查询",
        "搜索附近地点并选定目的地"
      ],
      [
        "HistorySearch",
        "搜索历史",
        "复用上次的关键词或删除记录"
      ],
      [
        "DraftTextarea",
        "随笔草稿",
        "续写一段文字，保存并恢复快照"
      ],
      [
        "AgendaTextarea",
        "议程整理",
        "逐行录入议题，生成会议清单"
      ],
      [
        "FeedbackTextarea",
        "意见反馈",
        "检查反馈长度，模拟提交并返回编辑"
      ],
      [
        "TicketPin",
        "取票凭证",
        "填写六位取票码，领取纪念票根"
      ],
      [
        "PairPin",
        "设备配对",
        "切换设备，输满四位自动配对"
      ],
      [
        "LockerPin",
        "储物柜",
        "遮罩输入，错误时重新填写"
      ],
      [
        "MaskedPhone",
        "掩码输入",
        "输入或粘贴手机号，自动按 3、4、4 位分组。提交时仅保留数字。"
      ],
      [
        "DistanceGroup",
        "里程换算",
        "更换距离单位，输入里程查看换算结果。"
      ],
      [
        "HandleGroup",
        "个人主页",
        "编辑公开短名，检查可用格式并预览主页地址。"
      ],
      [
        "PackingGroup",
        "打包清单",
        "用回车或添加按钮记下物品，勾选已装好的行李。"
      ],
      [
        "TravelTags",
        "旅途手帐",
        "为旅行记录添加、删除和还原标签。"
      ],
      [
        "ThemeTags",
        "灵感词库",
        "从推荐词挑选或批量粘贴，试试重复词和清空。"
      ],
      [
        "InviteTags",
        "邀请名单",
        "录入来宾姓名，生成座签后返回编辑。"
      ],
      [
        "ReviewMentions",
        "协作评论",
        "提及评审人，发布本地留言"
      ],
      [
        "TopicMentions",
        "话题标签",
        "补全话题并预览手记"
      ],
      [
        "NoteMentions",
        "会议纪要",
        "从会议记录中提取跟进名单"
      ],
      [
        "CityComplete",
        "城市速查",
        "输入拼音或城市名，将目的地加入行程"
      ],
      [
        "MailComplete",
        "邮箱补全",
        "选择邮箱后缀，添加收件人"
      ],
      [
        "CommandComplete",
        "快捷指令",
        "输入指令，为笔记重点添加高亮"
      ]
    ]
  },
  "MarkdownEditor": {
    "intro": "写作时实时对照排版，支持标题、引用、清单、表格和代码块。选中文字后试试 Ctrl 或 ⌘ 配合 B、I、K。",
    "props": [
      [
        "value / defaultValue",
        "string",
        "受控或初始 Markdown 文本。"
      ],
      [
        "onChange",
        "(text: string) => void",
        "输入和排版后返回原始 Markdown。"
      ],
      [
        "mode / defaultMode",
        "edit | split | preview",
        "编辑、对照或预览，默认对照。窄屏下改为上下排列。"
      ],
      [
        "onModeChange",
        "(mode: MarkdownMode) => void",
        "切换查看方式时通知。"
      ],
      [
        "toolbar / showCount",
        "boolean",
        "排版工具与字符统计，默认开启。"
      ],
      [
        "height / placeholder",
        "number / string",
        "编辑区高度默认 224px，可设置空内容提示。"
      ],
      [
        "readOnly / disabled",
        "boolean",
        "只读保留查看方式切换，禁用时停止交互。"
      ],
      [
        "name / form / ref",
        "string / string / Ref<HTMLTextAreaElement>",
        "表单字段名、关联表单和原文文本域引用。"
      ]
    ],
    "cases": [
      [
        "RecipeNotes",
        "烘焙手札",
        "调整人数换算用量，插入配方，切换成阅读卡。"
      ],
      [
        "ReleaseNotes",
        "版本日志",
        "编写更新说明，插入代码或表格，下载 Markdown 文件。"
      ],
      [
        "FieldNotes",
        "林间清单",
        "勾选背包里的装备，清单进度随 Markdown 同步变化。"
      ]
    ]
  },
  "RichTextEditor": {
    "intro": "切换编辑、HTML 源码和预览。可编排图文、链接和表格，调整字号与颜色，增删行列。长文支持全屏、查找替换与撤销重做。",
    "props": [
      [
        "value / defaultValue",
        "string",
        "受控 HTML 或非受控初始 HTML。回填已保存的内容时使用 value。"
      ],
      [
        "onChange",
        "(html: string) => void",
        "返回清理后的 HTML。仅保留支持的标签、属性与排版样式。"
      ],
      [
        "onTextChange",
        "(text: string) => void",
        "返回纯文本，可用于摘要、字数统计和必填校验。"
      ],
      [
        "toolbar",
        "boolean | 'full' | 'compact'",
        "默认 true 与 full 均为完整工具栏。compact 适合窄栏，false 隐藏工具栏。"
      ],
      [
        "showViewSwitch",
        "boolean",
        "默认 true。工具栏开启时在底部显示编辑、源码和预览。源码修改实时生成清理后的 HTML。"
      ],
      [
        "height",
        "number",
        "正文高度，默认为 156px。工具栏和底栏另计。"
      ],
      [
        "showCount",
        "boolean",
        "默认 true，显示正文字数。"
      ],
      [
        "allowImages",
        "boolean",
        "默认 true，可插入本地 PNG、JPEG、WebP、GIF 或粘贴截图，单张上限 2 MB。图片内嵌在 HTML 中。"
      ],
      [
        "maxLength",
        "number",
        "限制清理后的 HTML 字符串长度，包含标签、样式与内嵌图片。编辑超限时保留上次内容。"
      ],
      [
        "disabled / readOnly",
        "boolean",
        "禁用交互或只读展示。只读时允许选中正文。"
      ],
      [
        "aria-invalid / aria-describedby",
        "boolean / string",
        "标记校验失败并关联提示内容。"
      ],
      [
        "name / form",
        "string",
        "提交字段名及外部表单 ID。"
      ],
      [
        "placeholder",
        "string",
        "空内容提示。"
      ],
      [
        "ref",
        "Ref<HTMLDivElement>",
        "指向正文区域，可在表单校验失败后调用 focus()。"
      ]
    ],
    "cases": [
      [
        "TravelJournal",
        "山间日记",
        "全屏排版长文，插入图片、引用与列表，切换 HTML 源码与预览。"
      ],
      [
        "LetterPress",
        "慢邮信笺",
        "使用紧凑工具栏，切换信纸颜色，撤销修改或重置正文。"
      ],
      [
        "BriefEditor",
        "排练通知",
        "编辑排练表格和联系链接，校验字数，保存后切换只读或回填上次内容。"
      ]
    ]
  },
  "CodeEditor": {
    "intro": "编辑带行号与语法高亮的代码。HTML 支持代码、分栏和预览三种视图。按 Tab 缩进、Shift + Tab 取消缩进。",
    "props": [
      [
        "value / defaultValue",
        "string",
        "受控内容或非受控初始内容。"
      ],
      [
        "onChange",
        "(value: string) => void",
        "内容改变后返回更新的字符串。"
      ],
      [
        "disabled / readOnly",
        "boolean",
        "禁用或只读。"
      ],
      [
        "name / form",
        "string",
        "提交字段名及外部表单 ID。"
      ],
      [
        "placeholder",
        "string",
        "空内容提示。"
      ],
      [
        "language",
        "javascript | json | css | html | plaintext",
        "默认为 javascript。按语言高亮语法，超过 64000 字符改为纯文本显示。"
      ],
      [
        "showViewSwitch",
        "boolean",
        "默认 true。仅 HTML 显示代码、分栏、预览。窄屏分栏上下排列，预览只渲染支持的富文本内容。"
      ],
      [
        "theme / height",
        "light | dark / number",
        "默认浅色，编辑区默认高度 196px。"
      ],
      [
        "lineNumbers / tabSize",
        "boolean / number",
        "默认显示行号。每级缩进 1 至 8 个空格，默认 2。"
      ],
      [
        "ref",
        "Ref<HTMLTextAreaElement>",
        "指向原生文本域。"
      ]
    ],
    "cases": [
      [
        "PaletteCode",
        "配色实验室",
        "修改 JSON 预览配色，检查配置错误。"
      ],
      [
        "StudioCode",
        "代码稿纸",
        "试试多行缩进、取消缩进和行号切换。"
      ],
      [
        "SnippetCode",
        "片段收藏夹",
        "分栏预览 HTML，切换语言时分别保留不同片段的草稿。"
      ]
    ]
  },
  "NumberInput": {
    "intro": "直接输入数字，或用加减按钮和上下方向键微调。按 Enter 或离开输入框时，数值会按步长和上下限校正。",
    "props": [
      [
        "mode",
        "number | currency | percent | range | unit | scientific",
        "默认 number。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "currency",
        "string",
        "货币模式使用 ISO 货币代码，默认 CNY。"
      ],
      [
        "precision",
        "number",
        "控制小数位。百分比模式下 12.5 显示为 12.50%。"
      ],
      [
        "value / defaultValue",
        "number | null",
        "受控值或初始值。空值用 null 表示。"
      ],
      [
        "min / max",
        "number",
        "限制上下界。用 Home 和 End 直达已设置的边界。"
      ],
      [
        "step",
        "number",
        "步长默认为 1，支持小数。"
      ],
      [
        "suffix",
        "ReactNode",
        "在数值后显示单位。"
      ],
      [
        "readOnly / disabled",
        "boolean",
        "只读时保留焦点，禁用时跳过焦点。"
      ],
      [
        "onChange",
        "(value: number | null) => void",
        "传回数值，清空时返回 null。"
      ],
      [
        "format",
        "number | currency | percent",
        "指定两端显示格式。"
      ],
      [
        "mode=\"range\"",
        "value / defaultValue / onChange",
        "传入 [下限, 上限]，支持 null 表示不限。上下界互相约束，name 以 [0]、[1] 提交。format 可设 number、currency、percent。"
      ],
      [
        "mode=\"unit\"",
        "units: { value, label, scale }[]",
        "scale 是每个显示单位包含的基准单位数。value、min、max 与提交值保持基准单位，step、precision 作用于显示值。"
      ],
      [
        "unit / defaultUnit / onUnitChange",
        "string / string / (unit: string) => void",
        "受控或非受控切换单位，换算显示时保留原始数值。"
      ],
      [
        "mode=\"scientific\"",
        "precision / step",
        "输入 1.2e-6 形式的数值，失焦用科学计数法显示。precision 控制尾数展示位数，step 仅用于增减操作。"
      ]
    ],
    "cases": [
      [
        "SeatCount",
        "活动席位",
        "调整预约人数，查看剩余席位"
      ],
      [
        "WorkHours",
        "工时分配",
        "按半小时调整设计工时，预留机动时间"
      ],
      [
        "CanvasSize",
        "画布尺寸",
        "锁定比例调整宽高，交换方向"
      ],
      [
        "CurrencyAmount",
        "货币金额",
        "编辑单价、切换币种，失焦后显示千分位与小数位。"
      ],
      [
        "PercentRate",
        "百分比",
        "调整折扣比例，查看原价、优惠金额与实付金额。"
      ],
      [
        "IntervalBudget",
        "预算区间",
        "上下限联动，支持单边不限和快捷预算范围。"
      ],
      [
        "MeasureUnits",
        "单位切换",
        "在克与千克之间换算，始终按克提交。"
      ],
      [
        "LabScientific",
        "科学计数法",
        "输入正负指数，失焦格式化，保留原始精度。"
      ]
    ]
  },
  "Select": {
    "intro": "用单选菜单从一组选项中选择一项。方向键浏览，Enter 确认，Esc 收起。试试图标、分组和联动选择。",
    "props": [
      [
        "mode",
        "single | multiple | search | table | dialog | tree | cascader",
        "默认 single。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "value / defaultValue",
        "string | number",
        "选项值应唯一。父选项变化时，记得重置失效的子选项。"
      ],
      [
        "onChange",
        "ChangeEventHandler<HTMLSelectElement>",
        "从事件的 currentTarget.value 读取字符串。ref 指向负责表单提交的 select。"
      ],
      [
        "leading / optionIcon",
        "ReactNode / (value: string) => ReactNode",
        "分别设置触发器前置内容、各选项的图标。"
      ],
      [
        "multiple / size",
        "boolean / number",
        "多选或 size 大于 1 时显示原生列表。单选时 className 作用于外层容器。"
      ],
      [
        "virtual",
        "boolean",
        "长列表仅渲染可见选项。"
      ],
      [
        "options",
        "readonly (string | MultiSelectOption)[]",
        "可使用字符串或提供 value 与可选的 label、description、icon 和 disabled。"
      ],
      [
        "maxCount",
        "number",
        "限制可选数量，达到上限后仍可移除。"
      ],
      [
        "searchable / clearable",
        "boolean",
        "默认显示搜索和清空功能。"
      ],
      [
        "name / form",
        "string",
        "表单使用同一字段名分别提交已选值。"
      ],
      [
        "loadOptions",
        "(query, signal) => Promise<options>",
        "搜索时异步获取候选项，支持取消过期请求。"
      ],
      [
        "virtual / clearable",
        "boolean",
        "长列表仅渲染可见行，允许清空选中值。"
      ],
      [
        "options / columns",
        "{ value, label, fields?, disabled? }[] / { key, title }[]",
        "首列使用 label，附加列按 key 读取 fields，搜索同时匹配编号、名称与字段。"
      ],
      [
        "multiple / pageSize",
        "boolean / number",
        "跨页保留多选，默认每页 5 条。"
      ],
      [
        "value / defaultValue / onChange",
        "string | string[]",
        "单选提交记录编号，多选按选择顺序提交编号数组。"
      ],
      [
        "allowCreate / onCreate",
        "boolean / (option) => void",
        "无同名或同编号时允许创建，确认后回调以便持久化。"
      ],
      [
        "items",
        "readonly TreeNode[]",
        "节点包含 value、label 和可选的 children、icon、disabled。"
      ],
      [
        "leafOnly / showPath",
        "boolean",
        "仅允许末级节点或显示完整路径，默认均关闭。"
      ],
      [
        "defaultExpanded",
        "readonly string[]",
        "初始展开的节点标识。"
      ],
      [
        "disabled / clearable",
        "boolean",
        "禁用整个控件或隐藏清空操作，默认允许清空。"
      ],
      [
        "name / placeholder",
        "string",
        "设置 name 后按路径顺序提交同名字段，可用 FormData.getAll(name) 读取。"
      ]
    ],
    "cases": [
      [
        "IssuePriority",
        "任务优先级",
        "调整优先级，查看响应时限"
      ],
      [
        "RegionPair",
        "城市联动",
        "切换城市，更新可选场地"
      ],
      [
        "GroupedOwner",
        "分组选择",
        "选择负责人，查看本周排期"
      ],
      [
        "GuestMulti",
        "嘉宾邀请",
        "搜索嘉宾，确认邀请名单"
      ],
      [
        "RouteMulti",
        "漫游偏好",
        "选择三个兴趣，定制周末路线"
      ],
      [
        "FilterMulti",
        "内容筛选",
        "按类型过滤素材并清空条件"
      ],
      [
        "RemoteDirectory",
        "远程搜索",
        "模拟异步查询成员，输入新关键词时取消上次请求。"
      ],
      [
        "VirtualLocations",
        "虚拟长列表",
        "在一万个库位中搜索或滚动，按 Home、End 快速定位。"
      ],
      [
        "RecordLookup",
        "表格选择客户",
        "搜索客户名称、编号或所属地区，对照多列信息后选择。"
      ],
      [
        "CreateChoice",
        "随输入创建选项",
        "输入新标签后创建并选中，重复名称会自动匹配已有选项。"
      ],
      [
        "CrossPagePicker",
        "跨页分配成员",
        "在弹窗内翻页、搜索、全选本页，确认前可以取消更改。"
      ],
      [
        "TeamSelect",
        "团队成员",
        "搜索团队成员，指派评审人"
      ],
      [
        "ArchiveSelect",
        "文稿归档",
        "展开多级目录，确认文稿位置"
      ],
      [
        "TopicSelect",
        "课程分类",
        "按主题浏览课程并收藏"
      ],
      [
        "VenueCascader",
        "会议场地",
        "选择城市与会议空间"
      ],
      [
        "TopicCascader",
        "工单分派",
        "按问题分类查找负责团队"
      ],
      [
        "ArchiveCascader",
        "资料归档",
        "选择归档路径，确认或撤销"
      ]
    ]
  },
  "Transfer": {
    "intro": "勾选条目后在两栏之间移动。左右两侧可以分别搜索，全选只影响当前可见且可操作的条目。",
    "props": [
      [
        "items",
        "readonly TransferItem[]",
        "每项提供唯一 value 和 label，可附 description 或设置 disabled。"
      ],
      [
        "value / defaultValue",
        "readonly string[]",
        "右侧列表的当前或初始标识。"
      ],
      [
        "onChange",
        "(values: string[]) => void",
        "移动后返回右侧的完整选择。"
      ],
      [
        "titles",
        "readonly [string, string]",
        "左右栏标题，默认为待选和已选。"
      ],
      [
        "searchable / disabled",
        "boolean",
        "默认允许搜索，可禁用整个穿梭框。"
      ],
      [
        "name / form",
        "string",
        "使用同一字段名提交右侧的值。"
      ]
    ],
    "cases": [
      [
        "TeamTransfer",
        "成员分配",
        "搜索成员，批量调整项目组名单"
      ],
      [
        "ColumnTransfer",
        "报表列",
        "切换报表字段并预览结果"
      ],
      [
        "TrackTransfer",
        "演出曲目",
        "编排演出单，核对总时长"
      ]
    ]
  },
  "DatePicker": {
    "intro": "在日历上选择日期。方向键按天或周移动，Page Up 和 Page Down 切换月份，按 Enter 确认，按 Esc 取消。",
    "props": [
      [
        "type",
        "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
        "默认 date。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "shortcuts",
        "readonly { label: string, value: T }[]",
        "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
      ],
      [
        "value / defaultValue",
        "string",
        "使用 YYYY-MM-DD 格式的日期。空字符串表示未选择，不需要转换时区。"
      ],
      [
        "onChange",
        "(date: string) => void",
        "选择后返回日期字符串，清空后返回空字符串。"
      ],
      [
        "min / max",
        "string",
        "限制最早和最晚可选日期，包含两个边界。两个选择器可组合为日期范围。"
      ],
      [
        "clearable / disabled",
        "boolean",
        "默认可清空。禁用后不可展开，也不参与表单提交。"
      ],
      [
        "name / placeholder",
        "string",
        "name 指定表单字段名，placeholder 指定空值文案。请同时关联可见标签。"
      ],
      [
        "minuteStep",
        "number",
        "分钟间隔为 1 到 60，默认 1。"
      ],
      [
        "name / form / placeholder",
        "string",
        "表单名称、所属表单和空值提示。无效时间不参与提交。"
      ],
      [
        "ref",
        "Ref<HTMLButtonElement>",
        "指向打开浮层的按钮。"
      ],
      [
        "name",
        "string",
        "原生表单提交时使用的字段名。"
      ],
      [
        "placeholder",
        "string",
        "空值时的提示文案。"
      ]
    ],
    "cases": [
      [
        "StudioBooking",
        "预约场次",
        "选择工作坊日期和可用时段"
      ],
      [
        "DeliveryWindow",
        "交付期限",
        "查看 14 天内可选的交付日"
      ],
      [
        "PlanDates",
        "行程日期",
        "联动出发与返程，计算天数"
      ],
      [
        "FlightDateTime",
        "航班提醒",
        "修改起飞时间，选择提前提醒的时长。"
      ],
      [
        "VisitDateTime",
        "预约观星",
        "在跨夜时段按 15 分钟间隔选时间，确认或重新预约。"
      ],
      [
        "LetterDateTime",
        "寄往未来",
        "为信件设置拆封日期和时间，也可以重置表单。"
      ],
      [
        "SprintWeek",
        "按周选择",
        "选择 ISO 周，查看周一至周日的迭代安排"
      ],
      [
        "BillingMonth",
        "按月选择",
        "切换账单月，核对按日计费的当月费用"
      ],
      [
        "PeriodReports",
        "切换统计周期",
        "切换月、季度与年，保留当前月份并同步汇总交付量"
      ],
      [
        "LaunchQuarter",
        "按季度选择",
        "选定发布季度，倒推出准备与试运行月份"
      ],
      [
        "VintageYear",
        "按年选择",
        "按采收年份查看茶叶的陈放年数"
      ],
      [
        "PracticeDates",
        "多选日期",
        "跨月选择或移除排练日，确认后汇总场次"
      ],
      [
        "TripRange",
        "行程规划",
        "切换周末或跨月行程，估算费用"
      ],
      [
        "StatsRange",
        "访问分析",
        "按统计日期查看每日访问量"
      ],
      [
        "LeaveRange",
        "请假申请",
        "扣除周末后校验剩余额度"
      ],
      [
        "ExhibitHours",
        "日期时间范围",
        "安排展览开放和闭展时刻，按半小时计算时长"
      ],
      [
        "CourseWeeks",
        "周范围",
        "跨年安排课程，按周统计课次"
      ],
      [
        "LeaseMonths",
        "月份范围",
        "试选租期，按起止月份合计租金"
      ],
      [
        "GrowthQuarters",
        "季度范围",
        "切换统计区间，对比各季度的新增会员"
      ],
      [
        "MuseumYears",
        "年份范围",
        "按创作年份筛选展品，查看入选作品"
      ]
    ]
  },
  "TimePicker": {
    "intro": "分别选择小时和分钟，点击确定写入时间。可以用方向键调整，按 Enter 确认或按 Esc 放弃本次修改。",
    "props": [
      [
        "mode",
        "single | range | slots | duration",
        "默认 single。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "value / defaultValue",
        "string",
        "24 小时制 HH:mm，空字符串表示未选择。"
      ],
      [
        "min / max",
        "string",
        "以 HH:mm 限制当天可选范围。"
      ],
      [
        "minuteStep",
        "number",
        "每小时从 00 分起，按 1 至 60 分钟的间隔生成选项。"
      ],
      [
        "clearable",
        "boolean",
        "默认允许清空。"
      ],
      [
        "placeholder / disabled",
        "string / boolean",
        "设置空值提示和禁用状态。"
      ],
      [
        "onChange",
        "(time: string) => void",
        "确认时返回时间，清空时返回空字符串。"
      ],
      [
        "allowOvernight",
        "boolean",
        "默认关闭。打开后较早的结束时间视为次日，起止不能相同。"
      ],
      [
        "name / form",
        "readonly [string, string] / string",
        "分别提交开始和结束字段，可关联外部表单。"
      ],
      [
        "placeholder",
        "string",
        "默认显示“选择时间范围”。"
      ],
      [
        "disabled / clearable",
        "boolean",
        "默认启用并允许清空。"
      ],
      [
        "ref",
        "Ref<HTMLButtonElement>",
        "指向触发按钮。"
      ],
      [
        "options",
        "readonly (TimeSlotOption | string)[]",
        "字符串直接作为时段值。对象使用唯一且非空的 value，label 为显示文字，group 为分组名，hint 可补充说明。"
      ],
      [
        "TimeSlotOption.remaining / disabled",
        "number / boolean",
        "剩余名额为零时显示已满。disabled 可手动暂停预约，设置 hint 说明原因。不可预约的时段仍可查看。"
      ],
      [
        "placeholder / clearable / disabled",
        "string / boolean / boolean",
        "自定义未选择时的提示。默认可清空，清空返回空字符串。可禁用整个选择器。"
      ],
      [
        "name / form / ref",
        "string / string / Ref<HTMLButtonElement>",
        "提交选项的 value，不提交已失效的值。引用指向触发按钮。"
      ],
      [
        "min / max / step",
        "number",
        "总分钟数上下限和步长。默认从 0 分钟起每次增加 1 分钟。步长以最小值为起点。"
      ],
      [
        "presets",
        "readonly number[]",
        "常用时长的分钟数，默认提供 15、30、45、60、90、120。自动去重并隐藏不符合限制的值，空数组隐藏快捷区。"
      ]
    ],
    "cases": [
      [
        "ReminderTime",
        "阅读提醒",
        "选择常用时间，暂停或恢复提醒"
      ],
      [
        "OfficeHours",
        "会议时段",
        "联动起止时间，计算会议时长"
      ],
      [
        "FocusClock",
        "专注计时",
        "调整开始时间，查看跨日结果"
      ],
      [
        "StudyRange",
        "自习时段",
        "按一刻钟调整起止时间，查看自习时长。"
      ],
      [
        "NightRange",
        "夜间静音",
        "切换工作日与周末的跨夜静音计划。"
      ],
      [
        "StudioRange",
        "录音棚预约",
        "在营业时间内预约，体验清空和表单重置。"
      ],
      [
        "StudioTimeSlots",
        "影棚预约",
        "选择拍摄时段，模拟预订最后一个名额，再取消或重新预约。"
      ],
      [
        "DeliveryTimeSlots",
        "配送时间窗",
        "切换配送日期，比较不同时间窗的运费与可用状态。"
      ],
      [
        "GuidedTimeSlots",
        "展馆导览",
        "调整同行人数，按剩余名额查找合适的导览场次。"
      ],
      [
        "SessionDuration",
        "练习计划",
        "按五分钟步长安排练习，查看距离每日目标还有多久。"
      ],
      [
        "RentalDuration",
        "器材租用",
        "按半小时计费，选择租期，调整数量并生成报价。"
      ],
      [
        "ShiftDuration",
        "跨夜排班",
        "选择开班时间和工作时长，计算次日下班时间与休息安排。"
      ]
    ]
  },
  "Checkbox": {
    "intro": "用复选框管理多项独立选择。试试批量操作、必须保留的通知和逐步解锁的任务。",
    "props": [
      [
        "mode",
        "single | group | card",
        "默认 single。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "checked / defaultChecked",
        "boolean",
        "用 checked 控制当前状态，defaultChecked 指定初始状态。"
      ],
      [
        "onChange",
        "ChangeEventHandler<HTMLInputElement>",
        "通过 currentTarget.checked 读取勾选结果。"
      ],
      [
        "ref",
        "Ref<HTMLInputElement>",
        "用 ref 设置原生 indeterminate 属性，呈现部分选中的状态。"
      ],
      [
        "disabled",
        "boolean",
        "禁用项不能切换，批量操作时应单独处理。"
      ],
      [
        "options",
        "readonly (string | CheckboxGroupOption)[]",
        "字符串或包含 value、label、description、icon、disabled 的选项。"
      ],
      [
        "value / defaultValue",
        "readonly string[]",
        "受控或初始选择，按选项顺序输出。"
      ],
      [
        "checkAll / maxCount",
        "boolean / number",
        "可显示全选和半选。最大可选数包含已选禁用项，全选会超限时不可用。"
      ],
      [
        "direction",
        "horizontal | vertical",
        "默认水平排列并自动换行。"
      ],
      [
        "name / form / disabled",
        "原生表单属性",
        "同名多值提交，保留固定已选项。禁用整组时不提交。"
      ],
      [
        "maxCount",
        "number",
        "到达上限后，其余未选项暂时不可用。已选的固定项也占用名额。"
      ],
      [
        "checkAll",
        "boolean",
        "显示全选和部分选中状态。只切换可用项，超出上限时不能全选。"
      ],
      [
        "columns",
        "'auto' | 1 | 2 | 3 | 4",
        "默认随可用宽度排列。指定列数为上限，窄容器会自动换行。"
      ],
      [
        "name / form",
        "string",
        "提交字段名及关联表单 ID。非受控时重置表单可恢复默认值。"
      ],
      [
        "aria-label / aria-labelledby",
        "string",
        "用问题或外部标题标识整组卡片。"
      ]
    ],
    "cases": [
      [
        "BatchSelect",
        "批量选择",
        "切换全选、半选与单项选择"
      ],
      [
        "NotificationPrefs",
        "通知偏好",
        "修改订阅，保存或恢复设置"
      ],
      [
        "LaunchChecklist",
        "任务清单",
        "完成前置任务，解锁最后一步"
      ],
      [
        "KitChecks",
        "出行装备",
        "勾选单件或全选装备，查看准备进度。"
      ],
      [
        "StageChecks",
        "演出选曲",
        "挑选最多三首曲子，生成曲单后继续编辑。"
      ],
      [
        "DigestChecks",
        "订阅偏好",
        "选择感兴趣的消息，保存偏好或恢复默认。"
      ],
      [
        "FeedbackTopicCards",
        "反馈主题",
        "最多选两项，需要补充的内容随主题改变，清空后可重新填写。"
      ],
      [
        "TrailKitCards",
        "徒步行囊",
        "固定必备装备，选配其他用品，观察总重量和负重提示。"
      ],
      [
        "DigestCards",
        "周报订阅",
        "查看全选和部分选择，读取表单中的订阅栏目，重置为默认组合。"
      ]
    ]
  },
  "Radio": {
    "intro": "单选框适合同时展示少量互斥选项。相同 name 的选项组成一组，方向键可以在可用选项中切换。",
    "props": [
      [
        "mode",
        "single | group | card",
        "默认 single。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "name / value",
        "string",
        "同一组使用相同 name，每个选项使用不同 value。多组并列时可用 useId 生成组名。"
      ],
      [
        "checked / defaultChecked",
        "boolean",
        "受控时比较选项值与当前值。非受控时只给一个选项设置默认选中。"
      ],
      [
        "onChange",
        "ChangeEventHandler<HTMLInputElement>",
        "从 currentTarget.value 获取新选项。"
      ],
      [
        "disabled / required",
        "boolean",
        "禁用项无法选中。必答问题可以使用 required 触发表单校验。"
      ],
      [
        "options",
        "readonly (string | RadioGroupOption)[]",
        "选项的 value 应唯一，可附 label、description、icon 和 disabled。"
      ],
      [
        "value / defaultValue",
        "string",
        "当前选择或初始选择。"
      ],
      [
        "direction / variant",
        "horizontal | vertical · default | card",
        "默认横向排列，使用默认外观。"
      ],
      [
        "name / form",
        "string",
        "表单提交字段和所属表单的 ID。"
      ],
      [
        "required / disabled",
        "boolean",
        "必选或禁用整组。"
      ],
      [
        "ref",
        "Ref<HTMLDivElement>",
        "指向单选组容器。"
      ],
      [
        "required",
        "boolean",
        "启用原生表单的必选校验。"
      ],
      [
        "columns",
        "'auto' | 1 | 2 | 3 | 4",
        "默认随可用宽度排列。指定列数为上限，窄容器会自动换行。"
      ],
      [
        "disabled",
        "boolean",
        "禁用整组，保留选择且不随表单提交。"
      ],
      [
        "aria-label / aria-labelledby",
        "string",
        "用问题或外部标题标识整组卡片。"
      ]
    ],
    "cases": [
      [
        "ShippingSpeed",
        "配送方式",
        "选择配送时效，联动费用明细"
      ],
      [
        "ThemeRadio",
        "外观模式",
        "比较浅色、深色和系统外观"
      ],
      [
        "QuizRadio",
        "单选答题",
        "选择答案，查看解析后重试"
      ],
      [
        "TrailRadio",
        "路线难度",
        "对比路线介绍，选定行程后再重新选择。"
      ],
      [
        "SeatRadio",
        "剧院选座",
        "切换座区，查看对应的座位和票价。"
      ],
      [
        "PrintRadio",
        "装帧方式",
        "比较两种装帧，体验禁用选项与表单重置。"
      ],
      [
        "FeedbackChannelCards",
        "回访偏好",
        "选择电话回访后补充方便接听的时段，核对并记录回访方式。"
      ],
      [
        "WorkshopCards",
        "工作坊选场",
        "切换场次时跳过已满场次，预约后核对余位，也能取消和改约。"
      ],
      [
        "PlaybackCards",
        "离线清晰度",
        "以单列比较三档画质，调整下载时长并查看空间估算。"
      ]
    ]
  },
  "Segmented": {
    "intro": "在一组互斥选项中快速切换。滑块跟随选择移动，方向键、Home 和 End 跳过禁用项。",
    "props": [
      [
        "options",
        "readonly (string | SegmentedOption)[]",
        "传入字符串或含 value、label 和可选 icon、disabled 的对象。"
      ],
      [
        "value / defaultValue",
        "string",
        "当前或初始选中的标识，默认选择首个可用项。"
      ],
      [
        "onChange",
        "(value: string) => void",
        "切换时返回选中值。"
      ],
      [
        "block",
        "boolean",
        "铺满容器，选项等分可用宽度。"
      ],
      [
        "disabled",
        "boolean",
        "禁用整组。"
      ],
      [
        "name / form",
        "string",
        "使用给定字段名提交选中值。"
      ]
    ],
    "cases": [
      [
        "LandscapeSegment",
        "窗外光景",
        "切换不同时段的景色并收藏"
      ],
      [
        "WeekSegment",
        "阅读统计",
        "切换统计周期，比较阅读趋势"
      ],
      [
        "ShelfSegment",
        "灵感收藏",
        "切换网格与列表，筛选收藏"
      ]
    ]
  },
  "Switch": {
    "intro": "开关适合立即生效的二元设置。切换时保留原有偏好，并让关联选项的可用状态和预览一起更新。",
    "props": [
      [
        "checked / defaultChecked",
        "boolean",
        "用 checked 控制当前状态，或用 defaultChecked 设置初始状态。"
      ],
      [
        "onChange",
        "ChangeEventHandler<HTMLInputElement>",
        "读取 currentTarget.checked。支持点击关联标签或按空格切换。"
      ],
      [
        "disabled",
        "boolean",
        "临时锁定关联设置，保留原值。"
      ],
      [
        "name / value",
        "string",
        "勾选且未禁用时参与原生表单提交。开关状态使用 checked。"
      ]
    ],
    "cases": [
      [
        "QuietHours",
        "免打扰",
        "暂停通知，关闭后恢复原偏好"
      ],
      [
        "AutoBackup",
        "自动备份",
        "切换备份频率，立即模拟备份"
      ],
      [
        "FeatureSwitch",
        "阅读偏好",
        "即时预览字号和重点标注"
      ]
    ]
  },
  "Slider": {
    "intro": "拖动滑块或点击轨道调整数值。键盘聚焦后，方向键按步长微调，Home 和 End 跳到两端。",
    "props": [
      [
        "mode",
        "single | range",
        "默认 single。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "vertical",
        "boolean",
        "切换垂直方向，使用 style.height 调整轨道高度。"
      ],
      [
        "value / defaultValue",
        "number",
        "受控值或初始值，默认取最小值。"
      ],
      [
        "min / max",
        "number",
        "默认区间为 0 到 100。"
      ],
      [
        "step",
        "number",
        "默认步长为 1，可使用小数。"
      ],
      [
        "aria-valuetext",
        "string",
        "用带单位的说明朗读当前数值。"
      ],
      [
        "name / disabled",
        "string / boolean",
        "表单字段名和禁用状态。"
      ],
      [
        "onChange",
        "(value: number) => void",
        "拖动或按键调整时返回数值。"
      ],
      [
        "labels",
        "[string, string]",
        "分别设置两端的无障碍名称。"
      ]
    ],
    "cases": [
      [
        "SoundSlider",
        "音量调节",
        "拖动滑块，静音后恢复原音量"
      ],
      [
        "TypographySlider",
        "阅读排版",
        "联动字号和行高预览正文"
      ],
      [
        "BudgetSlider",
        "工时预算",
        "在固定预算内平衡设计和开发"
      ],
      [
        "MixVerticalSlider",
        "分轨混音",
        "纵向调整四条音轨的音量，切换混音预设。"
      ],
      [
        "FareRangeSlider",
        "票价区间",
        "拖动两端或选择预算，按票价筛选车次。"
      ],
      [
        "DaylightRangeSlider",
        "拍摄时段",
        "以半小时为单位调整起止时间，查看光照变化。"
      ],
      [
        "ClimateVerticalSlider",
        "温室控温",
        "设定温度上下限，切换测温点查看调温建议。"
      ]
    ]
  },
  "Rating": {
    "intro": "移入星标预览分值，移出恢复已选分数。点击或用方向键打分，可启用半星，支持将已提交的分数切换为只读。",
    "props": [
      [
        "mode",
        "stars | faces | scale",
        "默认 stars。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "value / defaultValue",
        "number",
        "分数从 0 开始，0 表示尚未评分。"
      ],
      [
        "count",
        "number",
        "星标数量，默认 5，范围 1 至 10。"
      ],
      [
        "allowHalf",
        "boolean",
        "启用半星，键盘每次调整 0.5 分。"
      ],
      [
        "clearable",
        "boolean",
        "默认可以再次点击已选分值或按 Delete 清空。"
      ],
      [
        "readOnly / disabled",
        "boolean",
        "仅展示结果或临时禁用。"
      ],
      [
        "onChange",
        "(value: number) => void",
        "提交新分数时触发，悬停预览不改变结果。"
      ],
      [
        "labels",
        "readonly string[]",
        "按 1 至 5 分提供五个短标签。缺项使用默认满意度文案。"
      ],
      [
        "name / form",
        "string",
        "表单字段名与所属表单的 id。未评分时提交空字符串，重置表单会还原非受控初始值。"
      ],
      [
        "aria-label / aria-labelledby",
        "string",
        "为单选组提供问题名称。Tab 进入，方向键改选，Home 和 End 跳至首尾。"
      ]
    ],
    "cases": [
      [
        "CourseRating",
        "课程评价",
        "半星打分，提交后可再次修改"
      ],
      [
        "MovieRating",
        "电影打分",
        "查看个人打分对均分的影响"
      ],
      [
        "ServiceRating",
        "服务反馈",
        "根据分数切换反馈标签"
      ],
      [
        "SurveyFaces",
        "调研反馈",
        "选择满意度，按分数追问体验细节，确认后可修改。"
      ],
      [
        "MoodDiary",
        "心情日记",
        "自定义表情含义，按日期独立记录，试试清除与回看。"
      ],
      [
        "WorkshopFaces",
        "工作坊复盘",
        "为多个环节打分，实时计算平均值并用表单重置。"
      ],
      [
        "RecommendScale",
        "推荐意愿",
        "提交一次推荐度调查，查看受访者分组和净推荐值如何变化。"
      ],
      [
        "ConfidenceScale",
        "信心刻度",
        "用自定义刻度记录练习前后两次自评，比较分数变化。"
      ],
      [
        "SurveyResults",
        "答卷回访",
        "切换不同受访者的历史答案，查看只读、锁定与补录状态。"
      ]
    ]
  },
  "ColorPicker": {
    "intro": "在色板上拖动取色，也能用方向键微调或直接输入 HEX。按确定或 Enter 提交，取消或 Esc 恢复原色。",
    "props": [
      [
        "value / defaultValue",
        "string",
        "支持 #RGB 与 #RRGGBB，默认 #285DEA。"
      ],
      [
        "onChange",
        "(hex: string) => void",
        "确认后返回大写的六位 HEX 色值，包含 #。"
      ],
      [
        "presets",
        "readonly string[]",
        "自定义常用色列表。"
      ],
      [
        "disabled",
        "boolean",
        "禁用调色按钮。"
      ],
      [
        "name / form",
        "string",
        "在关联表单中提交确认后的色值。"
      ]
    ],
    "cases": [
      [
        "CoverColor",
        "封面配色",
        "为渐变海报选择封面主色"
      ],
      [
        "TextColor",
        "文字对比",
        "检查阅读对比度并优化文字颜色"
      ],
      [
        "LabelColor",
        "日历标记",
        "为不同日程设置独立标记色"
      ]
    ]
  },
  "ImageCropper": {
    "intro": "以固定宽高比取景，拖动画面或双指缩放。可用方向键和加减键微调，按 Home 复位。",
    "props": [
      [
        "src / alt",
        "string",
        "提供可供画布读取的图片及其文字说明，推荐同源图片或本地数据地址。"
      ],
      [
        "aspect",
        "number",
        "裁剪区域宽高比，默认 1，范围 0.5 至 3。"
      ],
      [
        "outputWidth",
        "number",
        "输出 PNG 的像素宽度，默认 640，范围 1 至 2048。"
      ],
      [
        "onReadyChange",
        "(ready: boolean) => void",
        "监听加载和可导出状态。"
      ],
      [
        "disabled",
        "boolean",
        "锁定拖动和缩放。"
      ],
      [
        "ref",
        "Ref<ImageCropperHandle>",
        "reset() 复位。toDataURL() 导出 PNG 数据地址，无法导出时返回 undefined。"
      ]
    ],
    "cases": [
      [
        "AvatarCrop",
        "头像工坊",
        "选择本地图片或使用插画，调整后下载头像。"
      ],
      [
        "CoverCrop",
        "专辑封面",
        "在方形、横版和竖版之间改变封面构图。"
      ],
      [
        "PrintCrop",
        "版画取景",
        "挑选画作，连续保存不同取景到画廊。"
      ]
    ]
  },
  "SignaturePad": {
    "intro": "通过鼠标、触控笔或手指绘制平滑笔迹，支持撤销、重做和透明背景导出。适合便笺和手写落款。",
    "props": [
      [
        "color / strokeWidth",
        "string / number",
        "新笔画的颜色与粗细，默认深墨色和 3px。"
      ],
      [
        "height / background",
        "number / string",
        "画布高度默认 168px，导出背景默认透明。"
      ],
      [
        "defaultValue",
        "readonly SignatureStroke[]",
        "初始笔迹，坐标按画布宽高归一化。"
      ],
      [
        "onChange",
        "(value: SignatureStroke[]) => void",
        "完成笔画、撤销、重做或清空时返回笔迹。"
      ],
      [
        "placeholder",
        "string",
        "画布为空时的书写提示，不会导出。"
      ],
      [
        "disabled / tools",
        "boolean",
        "默认可书写并显示撤销、重做和清空按钮。"
      ],
      [
        "ref",
        "Ref<SignaturePadHandle>",
        "调用 undo()、redo()、clear()、isEmpty() 和 toDataURL()。空白时不导出图片。"
      ]
    ],
    "cases": [
      [
        "InkPad",
        "手写落款",
        "试用不同笔色和粗细，下载透明底 PNG。"
      ],
      [
        "TracePad",
        "星座描摹",
        "沿星图连线，隐藏参考图查看自己的笔迹。"
      ],
      [
        "CardPad",
        "问候卡片",
        "在彩色信纸上落款，预览并重新书写。"
      ]
    ]
  },
  "Upload": {
    "intro": "支持点击、拖入或粘贴文件，校验类型、大小和数量。默认保留在本地，提供 action 或 request 后可上传、暂停并重试。",
    "props": [
      [
        "value / defaultValue",
        "readonly File[]",
        "传入选中文件或初始文件。受控模式需要在 onChange 中更新 value。"
      ],
      [
        "onChange / onError",
        "(files: File[]) => void / (messages: string[]) => void",
        "选择或移除后返回有效文件列表，校验失败时报告原因。未配置上传端点时仅保留本地文件。"
      ],
      [
        "accept / maxSize",
        "string / number",
        "扩展名或 MIME 类型用逗号分隔，例如 .png,image/jpeg。maxSize 为单文件字节上限。"
      ],
      [
        "multiple / maxFiles",
        "boolean / number",
        "默认单选。开启多选后可限制队列中的文件总数。"
      ],
      [
        "label / hint",
        "string",
        "选择区主文案和规则说明。"
      ],
      [
        "showList / disabled",
        "boolean",
        "默认显示可移除的文件列表。传输期间可锁定选择区。"
      ],
      [
        "action / request",
        "string / (part) => Promise<unknown>",
        "只配置可信地址。未设置时仅选文件。自定义 request 优先，接收 file、chunk、uploadId、index、total、signal。"
      ],
      [
        "chunkSize",
        "number",
        "分片字节数，默认整文件。action 逐片 POST multipart，含 file（当前片）、uploadId、index（从 0 起）、total、name、size。服务端按 uploadId 和 index 幂等接收并合并，2xx 表示已确认。"
      ],
      [
        "resumeKey",
        "string",
        "按用户和上传目标设置唯一键，在本机记录已确认片数。刷新后重选同名、同大小、同修改时间文件可续传。取消时清除进度，服务端需另行回收过期片。"
      ],
      [
        "autoUpload / pastable",
        "boolean",
        "默认均关闭。配置传输后可自动开始。开启粘贴后，聚焦上传区粘贴文件，复用格式、大小、数量限制。"
      ],
      [
        "onProgress / onSuccess",
        "(percent, file) / (result, file)",
        "每次确认分片回传百分比。成功返回最后一片响应。失败通过 onError 提示，可从未确认的片重试。"
      ]
    ],
    "cases": [
      [
        "UploadQueue",
        "附件队列",
        "添加附件，模拟传输和取消"
      ],
      [
        "AvatarUpload",
        "头像预览",
        "选择图片，调整裁剪和尺寸"
      ],
      [
        "TextUpload",
        "文稿导入",
        "读取文本，统计和预览内容"
      ],
      [
        "UploadChunks",
        "分片传输与断点续传",
        "使用本地回调逐片确认，尝试暂停、继续、模拟中断和重试。"
      ],
      [
        "UploadClipboard",
        "粘贴与校验",
        "聚焦选择区后粘贴截图或文件，也可拖放和批量选择。"
      ]
    ]
  },
  "PageHeader": {
    "intro": "组合标题、返回、状态和页面操作。容器变窄时优先保留主操作，其他操作收入更多菜单。",
    "props": [
      [
        "title / description / status",
        "ReactNode",
        "页面标题、说明和并列状态。标题可自动换行。"
      ],
      [
        "headingLevel",
        "1 | 2 | 3",
        "指定标题层级，默认使用 h1。嵌套页面可改用 h2 或 h3。"
      ],
      [
        "onBack / backLabel",
        "() => void / string",
        "传 onBack 显示返回按钮。可用 backLabel 指定目的地。"
      ],
      [
        "actions",
        "readonly PageHeaderAction[]",
        "每项含唯一 value 和 label，可设 primary、danger、disabled、icon。优先显示首个主操作，按可用宽度展示一至三项。"
      ],
      [
        "onAction",
        "(value: string) => void",
        "顶部按钮和更多菜单共用操作回调。"
      ],
      [
        "leading / extra / children",
        "ReactNode",
        "分别放在标题上方、操作区前方与页头底部，适合面包屑、筛选器或页签。"
      ],
      [
        "className",
        "string",
        "页头外层类名。"
      ]
    ],
    "cases": [
      [
        "ProjectPageHeader",
        "项目详情",
        "返回项目列表，切换收藏、置顶和项目状态。"
      ],
      [
        "InboxPageHeader",
        "消息中心",
        "切换消息范围，批量标记已读或清除已读消息。"
      ],
      [
        "InvoicePageHeader",
        "报价详情",
        "查看报价、复制单号并切换编辑或确认状态。"
      ]
    ]
  },
  "CommandPalette": {
    "intro": "按名称、分组和关键词查找命令。用方向键选择、Enter 执行、Esc 关闭，关闭后焦点回到原位置。",
    "props": [
      [
        "maxResults",
        "number",
        "从全部命令中搜索，最多展示前若干个匹配项。超出时提示继续输入，默认不限制。"
      ],
      [
        "items",
        "readonly CommandItem[]",
        "每项含唯一 value 和 label，可提供 group、description、keywords、icon 及 disabled。多词搜索以空格分隔。"
      ],
      [
        "onSelect",
        "(value: string) => void",
        "执行可用命令后返回选中值并请求关闭。"
      ],
      [
        "open / defaultOpen / onOpenChange",
        "boolean / boolean / (open: boolean) => void",
        "控制弹窗开合或设置初始状态。受控时请将回调的值传回 open。"
      ],
      [
        "shortcut",
        "boolean",
        "开启后可用 Ctrl + K 或 ⌘ + K 切换。多实例优先响应聚焦的触发器，否则取第一个可见面板。默认关闭。"
      ],
      [
        "triggerLabel / title / placeholder / emptyText",
        "string",
        "自定义触发器、面板标题、搜索提示和空结果文案。"
      ],
      [
        "disabled / className",
        "boolean / string",
        "禁用触发与快捷键，或设置外层类名。"
      ]
    ],
    "cases": [
      [
        "CommandWorkspace",
        "工作区操作",
        "查找项目、切换视图或把当前任务标为完成。"
      ],
      [
        "CommandCatalog",
        "物料检索",
        "搜索货号或分类，将可用物料加入领用单。"
      ],
      [
        "CommandRecent",
        "最近访问",
        "在文档间跳转，最近打开的条目自动置顶。"
      ]
    ]
  },
  "Affix": {
    "intro": "滚动时将工具栏固定在最近滚动容器的顶部或底部，离开内容区域后自动解除。无局部滚动容器时使用页面。",
    "props": [
      [
        "edge",
        "'top' | 'bottom'",
        "吸附方向，默认顶部。请保留足够的滚动空间。"
      ],
      [
        "offset",
        "number",
        "距指定边缘的非负像素数，默认 0。"
      ],
      [
        "onChange",
        "(pinned: boolean) => void",
        "吸附状态变化后通知调用方。"
      ],
      [
        "children",
        "ReactNode",
        "被固定的内容，滚动容器需设置可用高度和 overflow。"
      ]
    ],
    "cases": [
      [
        "RecipeAffix",
        "烘焙手册",
        "滚动看步骤，让当前进度保持在顶部"
      ],
      [
        "PlaylistAffix",
        "随身听",
        "翻看曲库，用吸底控制栏切歌与收藏"
      ],
      [
        "PackingAffix",
        "行囊清单",
        "勾选物品，查看固定的打包进度"
      ]
    ]
  },
  "FloatButton": {
    "intro": "将常用操作置于视口或相对定位容器的角落。可用单个按钮执行动作，或展开一组快捷操作。",
    "props": [
      [
        "label / icon",
        "string / ReactNode",
        "必填的操作名称和可选图标。"
      ],
      [
        "position",
        "'fixed' | 'absolute'",
        "默认固定在视口内。使用 absolute 时设置相对定位的父容器。"
      ],
      [
        "variant / extended",
        "'primary' | 'secondary' / boolean",
        "按钮样式与是否展示文字。"
      ],
      [
        "actions",
        "readonly FloatAction[]",
        "每项提供 label、onClick 和可选的 icon、disabled。提供列表时可展开菜单。"
      ],
      [
        "open / defaultOpen",
        "boolean",
        "受控或初始的菜单状态。"
      ],
      [
        "onOpenChange",
        "(open: boolean) => void",
        "监听快捷菜单开合。"
      ]
    ],
    "cases": [
      [
        "NotesFloat",
        "灵感便签",
        "从悬浮入口快速添加便签"
      ],
      [
        "MapFloat",
        "地图定位",
        "定位到展馆，回到地图起点"
      ],
      [
        "SketchFloat",
        "画板工具",
        "展开快捷操作，添加图形并撤销"
      ]
    ]
  },
  "NavigationMenu": {
    "intro": "在不同页面或分组间切换。横向菜单用左右键移动，竖向用上下键浏览可见项。展开分组后按 Esc 可收起。",
    "props": [
      [
        "items",
        "readonly NavigationItem[]",
        "每项包含唯一 value 与 label，可设置 icon、href、disabled 或 children。"
      ],
      [
        "value / defaultValue",
        "string",
        "当前选中的页面标识，默认选中首个可用页面。"
      ],
      [
        "direction",
        "'horizontal' | 'vertical'",
        "默认横向，可切换为纵向导航。"
      ],
      [
        "expanded / defaultExpanded",
        "readonly string[]",
        "控制展开的分组，支持多个分组同时展开。"
      ],
      [
        "onChange",
        "(value: string) => void",
        "选择页面时返回该项标识。"
      ],
      [
        "onExpandedChange",
        "(values: string[]) => void",
        "展开或收起分组时返回完整列表。"
      ]
    ],
    "cases": [
      [
        "RadioNavigation",
        "音乐频道",
        "按场景切换频道，收藏喜欢的曲目"
      ],
      [
        "LibraryNavigation",
        "知识空间",
        "展开文档目录，切换阅读内容"
      ],
      [
        "DeskNavigation",
        "任务中心",
        "按状态查看任务并完成待办"
      ]
    ]
  },
  "Breadcrumb": {
    "intro": "标出当前位置，点击上级返回。长路径保留起点和末尾几级，其余收进省略号菜单。",
    "props": [
      [
        "items",
        "readonly BreadcrumbItem[]",
        "按层级提供 value 和 label，可传入 icon 和 href。末项表示当前页面。"
      ],
      [
        "maxItems",
        "number",
        "显示位置数量，默认 4，最少 3，含折叠入口。"
      ],
      [
        "separator",
        "ReactNode",
        "自定义层级分隔符。"
      ],
      [
        "onChange",
        "(value: string) => void",
        "选择上级路径时返回目标标识。"
      ]
    ],
    "cases": [
      [
        "FolderBreadcrumb",
        "资料目录",
        "逐层进入文件夹，返回上级"
      ],
      [
        "MuseumBreadcrumb",
        "数字展馆",
        "展开折叠路径，跳到指定年代"
      ],
      [
        "GuideBreadcrumb",
        "学习地图",
        "返回课程选择章节，保留完成进度"
      ]
    ]
  },
  "Anchor": {
    "intro": "点击目录定位到正文，滚动时高亮当前章节。方向键移动焦点，Enter 确认位置，保留页面原有地址。",
    "props": [
      [
        "items",
        "readonly AnchorItem[]",
        "包含 id 和 label，id 对应目标元素的唯一标识，不加 #。"
      ],
      [
        "container",
        "RefObject<HTMLElement | null>",
        "指定滚动容器，默认跟随窗口。"
      ],
      [
        "direction",
        "'horizontal' | 'vertical'",
        "默认横向，可切换为纵向。"
      ],
      [
        "offset",
        "number",
        "定位时为固定页头等预留的像素数。"
      ],
      [
        "onChange",
        "(id: string) => void",
        "当前章节改变时通知。"
      ]
    ],
    "cases": [
      [
        "JourneyAnchor",
        "旅行手帐",
        "按站点翻阅山海手帐"
      ],
      [
        "GuideAnchor",
        "接入指南",
        "定位文档章节并标记已读"
      ],
      [
        "MenuAnchor",
        "手冲咖啡",
        "浏览豆单分类，收藏喜欢的豆款"
      ]
    ]
  },
  "BackTop": {
    "intro": "向下滚动后显示返回按钮。圆环表示阅读进度，点击会平滑滚动到起点。开启系统减弱动态效果时直接定位。",
    "props": [
      [
        "container",
        "RefObject<HTMLElement | null>",
        "默认回到窗口顶部。局部模式把按钮与滚动容器放在同一个相对定位的父元素内。"
      ],
      [
        "threshold",
        "number",
        "滚动多少像素后显示，默认 160。"
      ],
      [
        "showProgress",
        "boolean",
        "默认显示进度环。"
      ],
      [
        "onClick",
        "MouseEventHandler",
        "响应点击。调用 preventDefault 可阻止返回。"
      ],
      [
        "aria-label",
        "string",
        "按钮的无障碍名称，默认回到顶部。"
      ]
    ],
    "cases": [
      [
        "StoryBackTop",
        "长文阅读",
        "阅读长文，观察进度环变化"
      ],
      [
        "FeedBackTop",
        "消息记录",
        "跳到未读提醒再返回顶部"
      ],
      [
        "PaletteBackTop",
        "色彩样本",
        "选择色卡后回到顶部查看"
      ]
    ]
  },
  "Dropdown": {
    "intro": "将相关操作收进一个按钮。点击或用方向键打开菜单，键盘移动时跳过禁用项，按 Esc 关闭。",
    "props": [
      [
        "mode",
        "click | context",
        "默认 click。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "children",
        "ReactElement",
        "单个 Button 或原生 button 作为触发器。"
      ],
      [
        "items",
        "readonly DropdownItem[]",
        "每项包含 value 和 label。可设 icon、disabled、danger 或 divider。"
      ],
      [
        "activeValue",
        "string",
        "标出当前生效的菜单项。"
      ],
      [
        "onSelect",
        "(value: string) => void",
        "执行菜单项时返回标识。"
      ],
      [
        "open / defaultOpen",
        "boolean",
        "受控或初始展开状态。"
      ],
      [
        "onOpenChange",
        "(open: boolean) => void",
        "打开和关闭时通知调用方。"
      ],
      [
        "disabled",
        "boolean",
        "禁用整个菜单。"
      ],
      [
        "items[].children",
        "DropdownItem[]",
        "递归定义子菜单，左右键进入或返回，仅选择叶子项时触发 onSelect。"
      ],
      [
        "searchable",
        "boolean",
        "按路径搜索所有层级，Esc 清空搜索或返回上一级。"
      ],
      [
        "multiple",
        "boolean",
        "选择时保持菜单打开，可连续切换多个条目。"
      ],
      [
        "selectedValues / defaultSelectedValues / onValuesChange",
        "string[] / string[] / (values: string[]) => void",
        "设置已选项或初始选项，并接收新的值数组。"
      ],
      [
        "activeValue / onSelect",
        "string / (value: string) => void",
        "标注选中项，执行菜单命令时返回标识。"
      ],
      [
        "openOnClick",
        "boolean",
        "允许轻点或回车打开。开启时触发区域作为按钮，内部请勿再嵌套交互控件。"
      ],
      [
        "disabled / onOpenChange",
        "boolean / (open: boolean) => void",
        "禁用菜单或监听开关状态。"
      ],
      [
        "ref",
        "Ref<HTMLDivElement>",
        "指向触发区域。"
      ]
    ],
    "cases": [
      [
        "TaskDropdown",
        "任务操作",
        "完成、复制或归档任务，支持撤销"
      ],
      [
        "SortDropdown",
        "资源排序",
        "按更新时间、名称或大小重排列表"
      ],
      [
        "StatusDropdown",
        "在线状态",
        "切换忙碌状态，测试提醒规则"
      ],
      [
        "NestedActions",
        "多级操作菜单",
        "逐级选择导出格式，或直接搜索路径中的关键词。"
      ],
      [
        "FilterActions",
        "多选状态筛选",
        "连续勾选多个状态，列表即时同步筛选结果。"
      ],
      [
        "ArtMenu",
        "海报操作",
        "右键或长按海报，为山谷换色和装裱。"
      ],
      [
        "FileMenu",
        "文件整理",
        "为插画加星、制作副本或移到回收站。"
      ],
      [
        "DeskMenu",
        "专注桌面",
        "切换桌面壁纸，控制时钟显示。"
      ]
    ]
  },
  "Pagination": {
    "intro": "分页控制列表的浏览位置。可以点击页码或省略号跳转，使用左右方向键、Home 和 End 导航。窄屏自动切换到紧凑模式。",
    "props": [
      [
        "total / pageSize",
        "number",
        "total 为记录总数，pageSize 为每页条数，默认 10 条。"
      ],
      [
        "page / defaultPage",
        "number",
        "页码从 1 开始。page 控制当前页，defaultPage 用于初始化。"
      ],
      [
        "onChange",
        "(page: number) => void",
        "返回目标页码。修改筛选条件后记得同步重置当前页。"
      ],
      [
        "compact / disabled",
        "boolean",
        "紧凑模式只显示翻页按钮和页数。禁用后不响应操作。"
      ]
    ],
    "cases": [
      [
        "ArticlePages",
        "文章列表",
        "快速跳页，浏览不同文章"
      ],
      [
        "AuditPages",
        "事件记录",
        "调整每页条数并浏览记录"
      ],
      [
        "PhotoPages",
        "图集浏览",
        "切换图片并收藏喜欢的作品"
      ]
    ]
  },
  "Tabs": {
    "intro": "标签页在同一区域切换相关内容，保留各页的编辑状态。用左右方向键切换，Home 和 End 跳至首尾可用项。",
    "props": [
      [
        "items",
        "readonly TabItem[]",
        "每项提供唯一的 value、标签 label 和内容 panel。disabled 为 true 时跳过该项。"
      ],
      [
        "value / defaultValue",
        "string",
        "用 value 控制选中项，或设置默认页。默认选中第一个可用项。"
      ],
      [
        "onChange",
        "(value: string) => void",
        "点击或键盘切换时返回目标值。隐藏的面板保留挂载，草稿不会丢失。"
      ],
      [
        "variant",
        "line | segmented",
        "默认使用下划线，segmented 使用分段滑块。"
      ],
      [
        "aria-label / aria-labelledby",
        "string",
        "为每一组标签页提供可读的名称。"
      ],
      [
        "closable / items[].closable / onClose",
        "boolean / boolean / (value: string) => void",
        "逐项覆盖关闭权限，支持 Delete 关闭当前标签。"
      ],
      [
        "onAdd",
        "() => void",
        "提供回调后展示新增入口，由调用方更新 items。"
      ],
      [
        "reorderable / onReorder",
        "boolean / (items: TabItem[]) => void",
        "拖动或按 Alt + 方向键调整顺序，将新数组写回 items。"
      ],
      [
        "overflow / orientation",
        "'scroll' | 'menu' / 'horizontal' | 'vertical'",
        "空间不足时用菜单切换，垂直排列时使用上下键导航。"
      ]
    ],
    "cases": [
      [
        "TrafficTabs",
        "访问趋势",
        "按统计周期切换访问量图表"
      ],
      [
        "DraftTabs",
        "多份草稿",
        "切换通知渠道，保留各自文案"
      ],
      [
        "CourseTabs",
        "课程进度",
        "完成学习清单，解锁成果页"
      ],
      [
        "WorkspaceTabs",
        "多文档工作区",
        "新增、关闭或拖动标签，空间不足时通过更多菜单快速切换。"
      ],
      [
        "VerticalSettings",
        "垂直设置导航",
        "在侧边标签和内容之间切换，上下键跳过禁用项。"
      ]
    ]
  },
  "Steps": {
    "intro": "标明已完成、当前和后续步骤。试试播客工作室，设置时长与混音，模拟导出，再为成品评分。",
    "props": [
      [
        "items",
        "readonly StepItem[]",
        "每步包含 title，可提供 description 和 disabled。"
      ],
      [
        "current",
        "number",
        "当前下标从 0 开始，等于步骤总数表示全部完成。"
      ],
      [
        "direction",
        "'horizontal' | 'vertical'",
        "默认横向排列，长说明适合纵向展示。"
      ],
      [
        "status",
        "'process' | 'error' | 'wait'",
        "设置当前步骤的状态，默认为 process。"
      ],
      [
        "onChange",
        "(index: number) => void",
        "传入后允许点击可用步骤，由调用方更新 current。"
      ]
    ],
    "cases": [
      [
        "EpisodeStudio",
        "播客工作室",
        "调节混音，模拟导出并评分"
      ],
      [
        "WorkshopSteps",
        "活动报名",
        "选择场次，填写并确认信息"
      ],
      [
        "ReleaseSteps",
        "版本发布",
        "修复失败的步骤并重试"
      ],
      [
        "TourSteps",
        "展馆导览",
        "跳转展馆，收藏喜欢的展品"
      ]
    ]
  },
  "DataExplorer": {
    "intro": "将表格、统计值和图表联动展示。按字段分组，切换聚合和图形，点选分组查看明细并下载筛选结果。",
    "props": [
      [
        "data",
        "Dataset",
        "用 yuani/tabular 的 parseDataset 解析表头、行和数值列。切换数据源时请同步更换 key。"
      ],
      [
        "view",
        "DataViewConfig",
        "可选的受控配置，含 dimension、metric、aggregate、chart、order。省略时自动推断。"
      ],
      [
        "onViewChange",
        "(next: DataViewConfig) => void",
        "更新字段映射、图表或排序时触发。受控模式下请保存新配置并回传给 view。"
      ]
    ],
    "cases": [
      [
        "ProjectLedger",
        "项目台账",
        "导入 CSV、TSV 或 JSON，联动查看项目明细"
      ],
      [
        "TeamHours",
        "团队工时",
        "对比团队投入，按项目或成员汇总工时"
      ],
      [
        "MuseumVisits",
        "场馆客流",
        "按月查看参观人数和场馆趋势"
      ]
    ]
  },
  "LiquidFillChart": {
    "intro": "用动态液面展示容量、进度与占比。可并排比较多个容器，选择任意一项查看原始读数。",
    "props": [
      [
        "data / max",
        "readonly ChartDatum[] / number",
        "每项含 label、非负 value 和可选 color。默认上限 100，超出时按满格显示，提示保留真实读数。"
      ],
      [
        "shape / outline",
        "circle | rounded | drop / boolean",
        "默认圆形，可切换圆角方形和水滴形。外圈默认显示。"
      ],
      [
        "waves / amplitude",
        "number / number",
        "默认 2 层波浪，支持 1–3 层。振幅占半径的比例，默认 0.055，范围 0–0.2。"
      ],
      [
        "duration",
        "number",
        "一轮波动的毫秒数，默认 4200。关闭动画或开启系统减少动态效果后静止。"
      ],
      [
        "valueMode / showValue / showLabels",
        "percent | value / boolean / boolean",
        "默认显示百分比和名称。value 模式使用原始数值与格式化函数。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "DeepVoyage",
        "深海巡航",
        "漫游三处海域，跟踪探测器电量、鱼群迁移和采样分布，按日期复盘并导出观测日志。"
      ],
      [
        "TideTank",
        "潮汐水箱",
        "切换潮汐模式，用进排水控制台改变水位，观察液面缓动。"
      ],
      [
        "TeaDrops",
        "冷萃茶室",
        "切换杯型，调整三种茶饮的注入量，查看剩余容量。"
      ],
      [
        "MoonCharge",
        "月面补给",
        "选择月球车，分配充电站的储备电量，对比补给前后的续航。"
      ]
    ]
  },
  "BulletChart": {
    "intro": "将实际值、目标刻线和参考区间放在同一刻度上，快速判断达标情况和差距。",
    "props": [
      [
        "data",
        "readonly BulletDatum[]",
        "每项含 label、非负 value 和 target，可选 color 及 ranges。ranges 为该行的分界值。"
      ],
      [
        "max / ranges",
        "number / readonly number[]",
        "统一上限默认取全部有效实际值与目标的最大值。默认分界为上限的 50% 和 80%。"
      ],
      [
        "colors / targetColor",
        "readonly string[] / string",
        "背景区间色板与目标刻线颜色。单条记录的 color 控制实际值。"
      ],
      [
        "showValues / showAxis / grid",
        "boolean",
        "默认显示实际值、公共刻度和辅助网格。"
      ],
      [
        "barWidth / showTarget",
        "number / boolean",
        "实际条宽度默认 12px。默认显示目标线，隐藏后仍可从提示中查看目标。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "ReadingTargets",
        "阅读计划",
        "切换周次，选择书目调整今天的阅读量，比较实际进度与目标。"
      ],
      [
        "PrintTargets",
        "版画工坊",
        "追踪三个工序的成品率，调节目标线并查看达标数量。"
      ],
      [
        "RelayTargets",
        "接力里程",
        "切换赛程，按时间回放各队完成里程，定位领先队伍。"
      ]
    ]
  },
  "ChordChart": {
    "intro": "用弧段与弦带表现群组之间的交换流量，选择节点或弦带追踪流入与流出。",
    "props": [
      [
        "ringWidth / gap / startAngle",
        "number",
        "外环默认宽 12px，节点间隔 4°，起点在正上方。按顺时针旋转。"
      ],
      [
        "gradient / directed",
        "boolean",
        "默认使用两端颜色渐变，并在弦带上显示流动方向。"
      ],
      [
        "legend",
        "boolean",
        "按起点筛选出发流量，保留流向该节点的连接。"
      ],
      [
        "nodes",
        "readonly NetworkNode[]",
        "每项含唯一 id 和 label，可选 color、group。选中项按 nodes 原始下标编号。"
      ],
      [
        "links",
        "readonly NetworkLink[]",
        "source 和 target 引用节点 id，value 为正数，可设 color。点击连线选中终点。"
      ],
      [
        "showLabels",
        "boolean",
        "默认展示节点名称。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "MetroChord",
        "地铁换乘",
        "切换早晚高峰，点选换乘站，追踪最大客流去向。"
      ],
      [
        "SeedChord",
        "种子交换",
        "切换种子品种，查看各社区借出与收到的种子包。"
      ],
      [
        "StageChord",
        "舞台串场",
        "切换演出日，跟踪观众在四个舞台间的流动。"
      ]
    ]
  },
  "StreamChart": {
    "intro": "按时间堆叠多组非负数值，比较总量变化和各组在不同时刻的占比。",
    "props": [
      [
        "baseline / mode",
        "center | zero / value | percent",
        "默认沿中心展开并展示原值。可切换零基线或每个时刻的百分比构成。"
      ],
      [
        "smooth / showPoints / showLabels",
        "boolean",
        "默认启用平滑轮廓、定位点和时间标签。空值和负值按 0 堆叠。"
      ],
      [
        "labels / series",
        "readonly string[] / readonly ChartSeries[]",
        "类别标签和数据组。每组含 name、values 和可选 color，缺测值用 null。"
      ],
      [
        "grid",
        "boolean",
        "默认显示辅助网格。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "SoundStream",
        "海岸声景",
        "切换沿岸录音点，回放浪声、风声与鸟鸣的强度变化。"
      ],
      [
        "GardenStream",
        "四季花期",
        "切换园区和统计方式，查看每月的盛花品种。"
      ],
      [
        "StudioStream",
        "创作节奏",
        "调整时间粒度，比较创作各阶段的工时与占比。"
      ]
    ]
  },
  "ViolinChart": {
    "intro": "从每组原始样本计算核密度曲线，同时对照中位数、四分位距、均值和离散点。",
    "props": [
      [
        "data / color",
        "readonly BoxSample[] / string",
        "每组传 label、原始 values 和可选 color。若未单独指定颜色，可统一设置 color。"
      ],
      [
        "bandwidth",
        "number",
        "高斯核带宽使用数据原单位。默认按组自动计算，带宽越大曲线越平滑。"
      ],
      [
        "scale",
        "width | area",
        "默认各组最大宽度相同。area 使用统一密度比例。"
      ],
      [
        "showQuartiles / grid",
        "boolean",
        "默认显示四分位区间和辅助网格。"
      ],
      [
        "showMean / showPoints",
        "boolean",
        "默认隐藏均值与原始样本点。每组最多显示 160 个点，密度计算保留全部有效样本。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "BrewViolin",
        "手冲实验室",
        "切换研磨度，对比三种滤杯的萃取时长和中位数。"
      ],
      [
        "SprintViolin",
        "接力训练",
        "按训练周查看各棒次的成绩分布，点选选手回放分段。"
      ],
      [
        "HallViolin",
        "音乐厅调音",
        "改变座区与频段，探索混响时间的分布和原始测量点。"
      ]
    ]
  },
  "PolarChart": {
    "intro": "用角度表示方位或周期，用半径编码数值。在同一极坐标系中对照多条序列。",
    "props": [
      [
        "mode / max",
        "area | line | bar / number",
        "默认区域填充，可选择折线或柱形。max 固定径向上限。"
      ],
      [
        "innerRadius / startAngle",
        "number",
        "内半径比例默认 0.12，范围 0–0.65。第一项从正上方开始，角度顺时针增加。"
      ],
      [
        "levels / showLabels / showPoints",
        "number / boolean / boolean",
        "默认 4 层参考环，可设 2–6 层。默认显示角度标签与数据点。"
      ],
      [
        "labels / series",
        "readonly string[] / readonly ChartSeries[]",
        "类别标签和数据组。每组含 name、values 和可选 color，缺测值用 null。"
      ],
      [
        "grid",
        "boolean",
        "默认显示辅助网格。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "BirdPolar",
        "晨昏鸟鸣",
        "切换季节，比较两种鸟的鸣唱节律，定位最活跃的时刻。"
      ],
      [
        "LightPolar",
        "灯光配光",
        "选择灯罩和光束角，查看各方向的光强。"
      ],
      [
        "PulsePolar",
        "训练配速",
        "按圈切换骑行记录，叠加目标功率，逐段回放。"
      ]
    ]
  },
  "CalendarHeatmap": {
    "intro": "把每日记录放在真实的月历位置，用色阶对比数值，保留缺测日和零值的区别。",
    "props": [
      [
        "data / month",
        "readonly CalendarDatum[] / string",
        "每项含 date（YYYY-MM-DD）与 value。month 格式为 YYYY-MM，默认显示首条有效日期所在月份。"
      ],
      [
        "weekStart / showHeader",
        "0 | 1 / boolean",
        "默认周一开始并显示表头，设为 0 从周日开始。"
      ],
      [
        "min / max / colors",
        "number / number / readonly string[]",
        "默认自动计算色阶范围，跨月对比时可指定共同上下限和自定义色板。"
      ],
      [
        "gap / radius / showValues",
        "number / number / boolean",
        "日期间距默认 4px，圆角默认 6px，默认隐藏单元格数值。"
      ],
      [
        "legend",
        "boolean",
        "默认显示色阶图例。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "PianoCalendar",
        "琴房日历",
        "切换月份，选择日期记录练琴分钟数和当天曲目。"
      ],
      [
        "BirdCalendar",
        "候鸟观察簿",
        "切换物种，定位观测高峰并查看当天鸟群记录。"
      ],
      [
        "SolarCalendar",
        "屋顶发电",
        "比较不同月份的日发电量，调整达标阈值并查看日照时长。"
      ]
    ]
  },
  "Bar3DChart": {
    "intro": "通过旋转三维视角对比多个系列和类别的柱高。可拖动画面检查后排，也能用键盘逐项选择。",
    "props": [
      [
        "rotation / elevation",
        "number",
        "初始水平角 −32°，仰角默认 27°，可设 8–65°。修改 rotation 会重设角度。"
      ],
      [
        "showPresets",
        "boolean",
        "默认开启。允许旋转时显示立体、正面和俯看三个视角。"
      ],
      [
        "onVisibilityChange",
        "(visible: readonly boolean[]) => void",
        "图例切换后，按系列顺序返回可见状态。"
      ],
      [
        "rotatable",
        "boolean",
        "默认允许水平拖拽和按钮旋转。"
      ],
      [
        "gap",
        "number",
        "柱间空隙比例默认 0.26，范围 0.05–0.8。"
      ],
      [
        "max",
        "number",
        "固定竖轴上限，便于对照多批数据。"
      ],
      [
        "showValues",
        "boolean",
        "默认只显示选中柱的读数。开启后显示更多柱顶数值，空间不足时自动避让。"
      ],
      [
        "showLabels",
        "boolean",
        "默认显示类别和系列标签。"
      ],
      [
        "labels / series",
        "readonly string[] / readonly ChartSeries[]",
        "类别标签和数据组。每组含 name、values 和可选 color，缺测值用 null。"
      ],
      [
        "grid",
        "boolean",
        "默认显示辅助网格。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "StudioBlocks",
        "录音棚排期",
        "切换周次，旋转查看各录音棚的使用时长，调整预约。"
      ],
      [
        "ForestBlocks",
        "林地样方",
        "旋转观察样方高度，点选树木查看年轮与生长指标。"
      ],
      [
        "MetroBlocks",
        "客流沙盘",
        "选择日期，回放各站分时客流，切换柱顶数值。"
      ]
    ]
  },
  "BubbleChart": {
    "intro": "用横纵坐标表示两个数值，用气泡面积表示第三个数值。按组筛选或选择气泡查看完整读数。",
    "props": [
      [
        "data",
        "readonly BubblePoint[]",
        "每条记录含 label、x、y 与正数 size，可选 group 和 color。"
      ],
      [
        "xLabel / yLabel / sizeLabel",
        "string",
        "横轴、纵轴与面积的名称。"
      ],
      [
        "xUnit / unit / sizeUnit",
        "string",
        "分别对应横轴、纵轴和面积。formatValue 用于纵轴。"
      ],
      [
        "maxRadius / sizeLegend",
        "number / boolean",
        "最大半径默认 26px，尺寸图例默认开启。"
      ],
      [
        "grid / showLabels / zeroBaseline",
        "boolean",
        "默认显示网格和名称，坐标轴随数据变化，可选择包含零。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "SkyHarbor",
        "漫游群岛",
        "切换观光日和岛站，追踪热气球航线、飞行分布、风向与游客留言，下载当天记录。"
      ],
      [
        "PlanetBubbles",
        "行星图鉴",
        "切换星系，以气泡面积对照星球体积，选择一颗查看轨道。"
      ],
      [
        "ClimbBubbles",
        "攀岩路线",
        "按岩馆筛选，对照路线难度、完攀率和挑战人数。"
      ],
      [
        "WhaleBubbles",
        "鲸群追踪",
        "切换航次，在潜水深度和时长中寻找规模最大的鲸群。"
      ]
    ]
  },
  "Histogram": {
    "intro": "从原始样本生成等宽区间。切换分箱数和频数、百分比或概率密度，选中区间查看样本分布。",
    "props": [
      [
        "data",
        "readonly number[]",
        "传入原始数值，跳过非有限样本。选中的是从左到右的区间下标。"
      ],
      [
        "bins / min / max",
        "number",
        "自动分箱，也可设置 1–60 箱。min、max 控制统计范围。"
      ],
      [
        "mode",
        "count | percent | density",
        "默认频数，可切换区间占比和概率密度。"
      ],
      [
        "showValues / grid",
        "boolean",
        "默认隐藏柱顶读数，显示参考线。"
      ],
      [
        "gap / color",
        "number / string",
        "柱间距默认 2px，支持指定柱体颜色。"
      ],
      [
        "histogramBins",
        "(data, options?) => HistogramBin[]",
        "通过相同的 bins、min、max 取得各区间的 low、high、count、percent、density。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "BakeryBins",
        "烘焙称重",
        "调节分箱与质检范围，查看面团重量分布和合格率。"
      ],
      [
        "ShutterBins",
        "曝光实验",
        "调节曝光，观察模拟图像亮度分布和暗部细节。"
      ],
      [
        "MetroBins",
        "通勤时间",
        "切换通勤路线和统计口径，比较乘车时间与高频区间。"
      ]
    ]
  },
  "RoseChart": {
    "intro": "用等角度扇区展示周期或方向上的差异。可按面积或半径编码，切换图例不会改变各方向的位置。",
    "props": [
      [
        "data",
        "readonly ChartDatum[]",
        "每项含 label 和非负 value，可按项指定 color。类别沿顺时针排列。"
      ],
      [
        "scale / max",
        "area | radius / number",
        "默认按面积编码。max 固定上界，超出上界的数值按最大半径绘制。"
      ],
      [
        "innerRadius / centerLabel",
        "number / string",
        "中心半径比默认 0.26，范围 0–0.78。留白足够时显示合计或选中值。"
      ],
      [
        "startAngle / gap",
        "number",
        "首项中心默认在正上方，顺时针旋转。间隔默认 3°。"
      ],
      [
        "grid / showLabels",
        "boolean",
        "默认显示参考圆和外圈名称。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "WindRose",
        "风向观测",
        "切换观测季，查看八个方向的风频和主导风向。"
      ],
      [
        "PetalRose",
        "花笺配色",
        "切换花色方案，调整单色用量并观察花瓣比例。"
      ],
      [
        "BeatRose",
        "节拍环",
        "点选节拍调整重音，改变速度并回放整圈节奏。"
      ]
    ]
  },
  "DualAxisChart": {
    "intro": "在共同的分类轴上对比不同量纲的两组数据，分别指定左右纵轴的单位、范围和图形。",
    "props": [
      [
        "labels / left / right",
        "readonly string[] / ChartSeries / ChartSeries",
        "横轴标签和两组 name、values、可选 color。空值用 null。"
      ],
      [
        "leftType / rightType",
        "bar | line",
        "默认左柱右线，各自可切换。柱轴始终包含零。"
      ],
      [
        "leftUnit / rightUnit / formatRight",
        "string / string / (value: number) => string",
        "左侧默认使用 unit 和 formatValue，右侧可独立设置格式。"
      ],
      [
        "grid / smooth / showPoints / rightZero",
        "boolean",
        "前三项默认开启。右侧折线刻度可通过 rightZero 包含零。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "HarborDual",
        "港湾潮汐",
        "切换海湾和日期，对照每小时风速与潮位。"
      ],
      [
        "OvenDual",
        "烘焙曲线",
        "调节烘焙火力，回看炉温与升温速率。"
      ],
      [
        "ConservatoryDual",
        "植物园夜游",
        "比较两个展区的入园人数与平均停留时长。"
      ]
    ]
  },
  "ParallelCoordinates": {
    "intro": "把每条记录绘成跨越多条纵轴的折线。通过交点比较不同量程的维度，选中路径查看原始读数。",
    "props": [
      [
        "axes",
        "readonly ParallelAxis[]",
        "至少两轴。每轴提供 label，可选 unit、min、max、invert。"
      ],
      [
        "data",
        "readonly ParallelRecord[]",
        "每条记录含 label、与轴顺序一致的 values，可选 group 和 color。"
      ],
      [
        "grid / showPoints",
        "boolean",
        "默认展示网格和各轴交点。"
      ],
      [
        "levels / lineWidth",
        "number",
        "默认 4 级刻度，范围 2–6。默认线宽 2.4px。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "TentParallel",
        "帐篷选型",
        "按承重预算筛选帐篷，调整维度顺序并比较装备。"
      ],
      [
        "SwimParallel",
        "泳池测试",
        "选择泳姿和泳道，对比各分段成绩与划水次数。"
      ],
      [
        "OrchardParallel",
        "果园巡检",
        "按糖度区间筛选样本，查看地块、含水率和成熟度。"
      ]
    ]
  },
  "WordCloudChart": {
    "intro": "按权重排布词条。选择关键词查看权重，可调整字号、排列方式和配色，使用相同种子复现排版。",
    "props": [
      [
        "data",
        "readonly ChartDatum[]",
        "每项含非空 label 和正数 value。可用 color 覆盖色板。"
      ],
      [
        "minFont / maxFont / padding",
        "number",
        "默认最小 13px、最大 43px、间距 5px。空间不足时优先放置高权重词。"
      ],
      [
        "shape / rotation",
        "ellipse | rect / none | mixed",
        "默认在椭圆内横排。可选矩形区域或混合横竖排。"
      ],
      [
        "seed / maxWords",
        "number",
        "默认种子 0，最多 60 个候选词，可设 1–120。"
      ],
      [
        "colors",
        "readonly string[]",
        "按输入索引循环取色，单项指定的颜色优先。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "RadioCloud",
        "电台来信",
        "切换节目，点选听众来信中的关键词，阅读相关摘录。"
      ],
      [
        "TrailCloud",
        "游记索引",
        "按地貌筛选目的地，从高频关键词找到对应的步道。"
      ],
      [
        "VerseCloud",
        "诗笺工坊",
        "添加词条、调节字号权重或重新排版，制作自己的诗笺。"
      ]
    ]
  },
  "MapChart": {
    "intro": "通过区域和经纬度点位展示数值。点选区域或标记查看读数，可平移、缩放并恢复全图。",
    "props": [
      [
        "geo",
        "GeoFeatureCollection",
        "可选 GeoJSON 底图，支持 Polygon、MultiPolygon 和内部孔洞。"
      ],
      [
        "data / markers",
        "readonly MapDatum[] / readonly GeoPoint[]",
        "数值按 id 与底图关联。标记包含 id、label、lon、lat，可选 value、color。"
      ],
      [
        "colors / showValues",
        "readonly string[] / boolean",
        "自定义分区色阶。默认隐藏区域数值。"
      ],
      [
        "zoomable / showLabels / legend",
        "boolean",
        "默认开启平移缩放、名称和图例。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "TideMapView",
        "潮汐测站",
        "切换潮位时刻，点选海湾分区查看监测读数。"
      ],
      [
        "ParkMapView",
        "湿地巡护",
        "筛选巡护标记，放大水域查看观测站记录。"
      ],
      [
        "IslandMapView",
        "岛屿光伏",
        "调节不同片区的太阳能装机量，比较各岛出力。"
      ]
    ]
  },
  "FlyLineChart": {
    "intro": "按端点绘制带方向的弧线。选择线路追踪起止位置和流量，调整弧度与流动速度。",
    "props": [
      [
        "geo / points",
        "GeoFeatureCollection / readonly GeoPoint[]",
        "底图可选。每个点提供 id、label、lon 和 lat。"
      ],
      [
        "routes",
        "readonly FlightRoute[]",
        "使用 source 和 target 引用点位 id。value 为正数，可选 label、color。"
      ],
      [
        "curvature / duration / showTrail",
        "number / number / boolean",
        "弧度默认 0.24，单程默认 2200ms。可关闭流动轨迹。"
      ],
      [
        "zoomable / showLabels / legend",
        "boolean",
        "默认支持缩放、点位名称和图例。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "MailFlights",
        "群岛空邮",
        "切换分拨站，按线路追踪邮包流向。"
      ],
      [
        "BirdFlights",
        "候鸟迁飞",
        "回放春秋季迁徙，比较双向路线与停歇数量。"
      ],
      [
        "RescueFlights",
        "海湾救援",
        "调整调度中心和补给量，选择航线查看物资分配。"
      ]
    ]
  },
  "HeatmapChart": {
    "intro": "用色阶编码矩阵数值。点击单元格或用方向键在行列间移动，按回车选中。缺测位置单独标记。",
    "props": [
      [
        "xLabels / yLabels",
        "readonly string[]",
        "列标签与行标签。上下键换行，左右键逐格浏览。"
      ],
      [
        "values",
        "readonly (readonly (number | null)[])[]",
        "每个内层数组对应一行。索引 = 行号 × 列数 + 列号，缺测跳过但保留位置。"
      ],
      [
        "min / max / colors",
        "number / number / readonly string[]",
        "色阶范围默认跟随数据，超出范围按端点着色。传入至少两种 CSS 颜色。"
      ],
      [
        "gap / radius",
        "number",
        "格间距默认 4px，圆角默认 5px。"
      ],
      [
        "showValues / legend",
        "boolean",
        "默认隐藏格内数值并显示色阶。空间不足时自动精简读数。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "AuroraBase",
        "极光观测站",
        "切换观测站和日期，联动八种图表，追踪拍摄、筛选和归档并导出周报。"
      ],
      [
        "PoolHeat",
        "泳道预约",
        "点选泳道与时段，查看剩余名额、预约或撤销。"
      ],
      [
        "FocusHeat",
        "自习时段",
        "按周对照专注分钟数，编辑任一时段并查看累计变化。"
      ],
      [
        "GreenHeat",
        "温棚采光",
        "改变遮阳比例，查看不同区域的光照和传感器缺测情况。"
      ]
    ]
  },
  "TreemapChart": {
    "intro": "用矩形面积比较同一层级的份额。进入分支查看明细，用面包屑回到上级。",
    "props": [
      [
        "showValues / radius / gap",
        "boolean / number / number",
        "默认显示数值，圆角 8px，矩形间隔 4px。"
      ],
      [
        "data",
        "readonly HierarchyNode[]",
        "每项含 label、可选 color 和 children。正数叶子提供 value，父项汇总子项。"
      ],
      [
        "drillable / onDrill",
        "boolean / (index: number | null) => void",
        "默认允许逐级展开。返回根目录时传 null，选择和展开均用原树先序索引。"
      ],
      [
        "maxDepth / showLabels",
        "number / boolean",
        "默认显示 3 层和标签，层数可设 1–6。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "CabinTreemap",
        "小屋改造",
        "在两套改造方案间切换，展开房间查看各项用地。"
      ],
      [
        "VaultTreemap",
        "照片归档",
        "按年份查看相册空间，模拟压缩并核对节省容量。"
      ],
      [
        "GardenTreemap",
        "屋顶菜园",
        "调节菜畦面积，在作物与品种间逐级查看分配。"
      ]
    ]
  },
  "SunburstChart": {
    "intro": "从内圈到外圈阅读层级构成。点击父项可展开下一层，返回后可继续对比其他分支。",
    "props": [
      [
        "innerRadius / centerLabel",
        "number / string",
        "中心留白比例默认 0.36，范围 0–0.72。中心文案默认“总计”。"
      ],
      [
        "startAngle / gap",
        "number",
        "从正上方顺时针起算的角度，默认 0°。扇区间隔默认 2px。"
      ],
      [
        "data",
        "readonly HierarchyNode[]",
        "每项含 label、可选 color 和 children。正数叶子提供 value，父项汇总子项。"
      ],
      [
        "drillable / onDrill",
        "boolean / (index: number | null) => void",
        "默认允许逐级展开。返回根目录时传 null，选择和展开均用原树先序索引。"
      ],
      [
        "maxDepth / showLabels",
        "number / boolean",
        "默认显示 3 层和标签，层数可设 1–6。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "GalaxySunburst",
        "星系巡礼",
        "选择星区并逐级探索恒星与行星的观测记录。"
      ],
      [
        "LibrarySunburst",
        "阅读年轮",
        "切换季度和统计口径，查看不同门类的阅读构成。"
      ],
      [
        "BlendSunburst",
        "拼配茶室",
        "调节茶底占比，查看每种茶叶与花材的用量。"
      ]
    ]
  },
  "SankeyChart": {
    "intro": "沿流带观察分配和汇合，带宽表示流量。选中节点查看流入流出，点击连线定位目标节点。",
    "props": [
      [
        "nodeWidth / nodeGap",
        "number",
        "节点宽度默认 14px，纵向间隔默认 18px。"
      ],
      [
        "align",
        "end | start",
        "终点默认靠右对齐，start 放在可以到达的最早列。"
      ],
      [
        "gradient / showValues",
        "boolean",
        "默认开启流带渐变和节点数值标签。"
      ],
      [
        "nodes",
        "readonly NetworkNode[]",
        "每项含唯一 id 和 label，可选 color、group。选中项按 nodes 原始下标编号。"
      ],
      [
        "links",
        "readonly NetworkLink[]",
        "source 和 target 引用节点 id，value 为正数，可设 color。点击连线选中终点。"
      ],
      [
        "showLabels",
        "boolean",
        "默认展示节点名称。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "RiverSankey",
        "溪谷分水",
        "调节引水比例，沿水渠查看各片灌区的分水量。"
      ],
      [
        "NightSankey",
        "夜班换乘",
        "切换末班车与加班车，追踪不同站点的换乘客流。"
      ],
      [
        "PaperSankey",
        "再生纸厂",
        "调整回收率，比较再生纸、包装和损耗的去向。"
      ]
    ]
  },
  "GraphChart": {
    "intro": "用连线查看节点之间的关系与强度。切换布局或移动节点，查看直接相邻的连接。",
    "props": [
      [
        "layout / radius",
        "radial | circle / number",
        "默认将高连接度节点置于中心，也可沿圆周排列。默认半径 14px。"
      ],
      [
        "draggable / directed",
        "boolean",
        "默认允许拖动，按需开启方向箭头。"
      ],
      [
        "legend",
        "boolean",
        "使用节点的 group 生成可筛选图例。"
      ],
      [
        "nodes",
        "readonly NetworkNode[]",
        "每项含唯一 id 和 label，可选 color、group。选中项按 nodes 原始下标编号。"
      ],
      [
        "links",
        "readonly NetworkLink[]",
        "source 和 target 引用节点 id，value 为正数，可设 color。点击连线选中终点。"
      ],
      [
        "showLabels",
        "boolean",
        "默认展示节点名称。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "OrbitGraph",
        "深空中继",
        "切换通信拓扑，拖动中继星整理观测网络。"
      ],
      [
        "CastGraph",
        "剧团群像",
        "筛选剧目和工种，查看成员的合作场次。"
      ],
      [
        "MeadowGraph",
        "草甸食物网",
        "切换季节，沿箭头查看食物来源和捕食者。"
      ]
    ]
  },
  "BoxPlotChart": {
    "intro": "直接传入分组样本，比较中位数、四分位数、上下须和离群值。",
    "props": [
      [
        "data",
        "readonly BoxSample[]",
        "每组含 label、原始样本 values 和可选 color，跳过非有限值。"
      ],
      [
        "whiskers",
        "iqr | range",
        "默认按 1.5 倍四分位距识别离群值，range 用最小和最大值作须。"
      ],
      [
        "showMean / showOutliers",
        "boolean",
        "默认隐藏均值、显示离群点。"
      ],
      [
        "color / grid",
        "string / boolean",
        "箱体颜色与辅助网格，网格默认开启。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "PulseBoxes",
        "跑道计时",
        "对照三组跑者的单圈用时，检查离群点和训练前后的稳定性。"
      ],
      [
        "StudioBoxes",
        "陶瓷质检",
        "选择烧制批次，查看杯口直径分布和公差内的比例。"
      ],
      [
        "CloudBoxes",
        "云端延迟",
        "切换高峰与低峰，比较各节点的延迟分布和异常请求。"
      ]
    ]
  },
  "CandlestickChart": {
    "intro": "按时间顺序展示开、高、低、收四个数值，按需叠加移动平均线和成交量。",
    "props": [
      [
        "data",
        "readonly Candle[]",
        "每条含 label、open、high、low、close，可附 volume。按输入顺序绘制。"
      ],
      [
        "movingAverage",
        "number",
        "默认 0，传入至少 2 的整数计算最近 N 期收盘均值。"
      ],
      [
        "showVolume / grid",
        "boolean",
        "默认隐藏成交量，显示网格。"
      ],
      [
        "hollow / upColor / downColor",
        "boolean / string / string",
        "默认实心，开启后上涨柱空心。可分别指定涨跌颜色。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "WeatherCandles",
        "海岛温差",
        "平移观测窗口，核对每日早晚气温与最高、最低温。"
      ],
      [
        "AuctionCandles",
        "花市行情",
        "按周回看鲜花模拟报价，切换均线并对照成交量。"
      ],
      [
        "PowerCandles",
        "电网回放",
        "逐时播放用电负荷，跟踪时段峰谷和移动平均线。"
      ]
    ]
  },
  "WaterfallChart": {
    "intro": "依次累计每项增减，查看起点、变动和结余。插入合计柱可以核对任意阶段的小计。",
    "props": [
      [
        "data",
        "readonly WaterfallStep[]",
        "每项含 label 和可选 color。变动传有符号 value，合计只传 kind 为 total。"
      ],
      [
        "start / radius",
        "number",
        "初始值默认 0，柱端圆角默认 4px。"
      ],
      [
        "grid / connectors / showValues / legend",
        "boolean",
        "网格、连接线、数值和图例默认开启。"
      ],
      [
        "positiveColor / negativeColor / totalColor",
        "string",
        "设置增加、减少和合计颜色。单项 color 优先。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "TankFalls",
        "雨水花园",
        "调节灌溉用水，检查从清晨到傍晚的蓄水量。"
      ],
      [
        "TripFalls",
        "远行手账",
        "选择出行方案并调整住宿天数，查看预算结余。"
      ],
      [
        "CutFalls",
        "纪录片剪辑",
        "试剪片段或撤销剪辑，检查成片时长和目标差距。"
      ]
    ]
  },
  "LineChart": {
    "intro": "对比随时间变化的多组数据。移动指针或按方向键查看同一时刻的读数，点击或按回车锁定时刻。",
    "props": [
      [
        "smooth / showPoints",
        "boolean",
        "曲线平滑与节点显示，默认均开启。"
      ],
      [
        "zeroBaseline",
        "boolean",
        "让纵轴包含零，默认按有效数值范围取刻度。"
      ],
      [
        "labels / series",
        "readonly string[] / readonly ChartSeries[]",
        "类别标签和数据组。每组含 name、values 和可选 color，缺测值用 null。"
      ],
      [
        "grid",
        "boolean",
        "默认显示辅助网格。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "TideFest",
        "潮音音乐节",
        "切换演出日、回放人流，查看舞台、体验和入场数据并下载当日报表。"
      ],
      [
        "CableLine",
        "缆车气象台",
        "切换山谷与山顶气温，选中时刻查看缆车窗外的天气。"
      ],
      [
        "TrackLine",
        "接力训练",
        "逐圈对比两队用时，找出领先变化。"
      ],
      [
        "SensorLine",
        "温室探头",
        "模拟信号丢失，补齐缺失记录并查看恢复后的曲线。"
      ]
    ]
  },
  "BarChart": {
    "intro": "用分组、堆叠或百分比比较分类数据。支持横向排列，点击图例可筛选系列。",
    "props": [
      [
        "horizontal",
        "boolean",
        "默认竖向。开启后以横条展示长类别名，按行数自动增加高度。"
      ],
      [
        "stacked",
        "boolean",
        "默认分组排列。开启堆叠后正负值分别累计。"
      ],
      [
        "percent",
        "boolean",
        "默认关闭。开启后自动堆叠，可见系列的正负值分别计算占比，提示框同时显示原值和占比。"
      ],
      [
        "showValues",
        "boolean",
        "是否在柱上显示数值，默认关闭。"
      ],
      [
        "gap",
        "number",
        "组间空隙占比，默认 0.22，范围 0–0.8。"
      ],
      [
        "maxBarWidth",
        "number",
        "单柱最大宽度，默认 52px。横向时控制单柱厚度。"
      ],
      [
        "onVisibilityChange",
        "(visible: readonly boolean[]) => void",
        "图例切换后，按系列顺序返回可见状态。"
      ],
      [
        "radius",
        "number",
        "柱端圆角，默认 5px。"
      ],
      [
        "labels / series",
        "readonly string[] / readonly ChartSeries[]",
        "类别标签和数据组。每组含 name、values 和可选 color，缺测值用 null。"
      ],
      [
        "grid",
        "boolean",
        "默认显示辅助网格。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "RailBars",
        "车站客流",
        "切换工作日与周末，横竖对照早晚客流高峰。"
      ],
      [
        "BalanceBars",
        "水库收支",
        "调节每日放水量，对照正负柱和水库余量，定位亏损最大的一天。"
      ],
      [
        "BooksBars",
        "书架月报",
        "按借阅总量排序，横向对比图书占比，切换分组、堆叠和百分比。"
      ]
    ]
  },
  "PieChart": {
    "intro": "查看各项在总量中的占比。点击扇区聚焦一项，收起图例中的分类会重新计算占比。",
    "props": [
      [
        "data",
        "readonly ChartDatum[]",
        "每项含 label、value 和可选 color，使用正数。"
      ],
      [
        "innerRadius / startAngle",
        "number",
        "内外半径比 0–0.86，默认 0.58，取 0 为实心。起始角从正上方顺时针计度。"
      ],
      [
        "centerLabel / showPercent",
        "string / boolean",
        "圆心说明和占比标注，窄屏自动精简。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "ScentPie",
        "调香工作室",
        "选择一种香调并调节用量，观察香调比例和配方总量。"
      ],
      [
        "DayPie",
        "时间切片",
        "切换工作日与休息日，比较各项活动的时长和占比。"
      ],
      [
        "ReefPie",
        "珊瑚普查",
        "按海域查看珊瑚类型，切换实心与环形布局。"
      ]
    ]
  },
  "AreaChart": {
    "intro": "展示连续数值的规模与构成。叠加多组数据，跟随定位线读取每组的实际数值。",
    "props": [
      [
        "stacked / smooth / showPoints",
        "boolean",
        "堆叠默认关闭，平滑曲线默认开启，节点默认隐藏。"
      ],
      [
        "labels / series",
        "readonly string[] / readonly ChartSeries[]",
        "类别标签和数据组。每组含 name、values 和可选 color，缺测值用 null。"
      ],
      [
        "grid",
        "boolean",
        "默认显示辅助网格。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "PeakArea",
        "山径海拔",
        "选择徒步路线，移动定位点核对高度与已行里程。"
      ],
      [
        "GridArea",
        "绿电调度",
        "叠加太阳能与风力发电，调节云量观察总出力。"
      ],
      [
        "SoundArea",
        "排练混音",
        "调节两轨音量，在叠加与独奏间查看音量包络。"
      ]
    ]
  },
  "ScatterChart": {
    "intro": "查看两个数值的关系。用颜色区分组别，用气泡大小编码第三个数值，选择样本查看明细。",
    "props": [
      [
        "data",
        "readonly ScatterPoint[]",
        "每个样本含 label、x、y，可选 group、size 和 color。"
      ],
      [
        "xLabel / yLabel / xUnit",
        "string",
        "坐标轴标题与横轴单位。unit 和 formatValue 用于纵轴。"
      ],
      [
        "radius / trend",
        "number / boolean",
        "默认点半径 6px，可开启可见样本的线性拟合线。"
      ],
      [
        "grid / zeroBaseline",
        "boolean",
        "默认显示参考线，坐标轴按数据取值，可选择包含零。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "RoastScatter",
        "手冲实验",
        "切换咖啡豆，对照萃取时长与盲测评分，挑选一杯查看冲煮参数。"
      ],
      [
        "SprintScatter",
        "跑步训练",
        "对照配速与心率，按训练类型筛选，查看每次跑步记录。"
      ],
      [
        "KiteScatter",
        "风筝试飞",
        "调节风速并记录新一次试飞，用气泡大小比较留空时间。"
      ]
    ]
  },
  "RadarChart": {
    "intro": "用共同量程对照多个维度。点选轴标签或图中区域，查看该维度上各组的差值。",
    "props": [
      [
        "labels / series",
        "readonly string[] / readonly ChartSeries[]",
        "至少三个维度，每组提供 name、等长的非负数 values 和可选 color。"
      ],
      [
        "max / levels",
        "number",
        "刻度上限默认自动推算，网格默认 5 层，可设 2–8 层。"
      ],
      [
        "shape / showDots",
        "polygon | circle / boolean",
        "多边形或圆形网格，默认显示数据点。"
      ],
      [
        "legend",
        "boolean",
        "是否显示可交互图例，至少保留一项。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "LensRadar",
        "镜头档案",
        "在三支镜头中切换比较对象，查看各项表现。"
      ],
      [
        "PaddleRadar",
        "划艇训练",
        "切换训练周，选择一个维度核对与目标的差距。"
      ],
      [
        "MusicRadar",
        "音色实验室",
        "切换音色预设，点选维度调节参数，制作个人音色图。"
      ]
    ]
  },
  "FunnelChart": {
    "intro": "按顺序展示各阶段的数量和留存率。切换计算基准，定位变化最大的阶段。",
    "props": [
      [
        "data",
        "readonly ChartDatum[]",
        "各阶段的 label、value 和可选 color。按输入顺序绘制，每层至少预留 50px。"
      ],
      [
        "rateBase / showRate",
        "previous | first / boolean",
        "默认与前一阶段相比，可改为首阶段或关闭比例。"
      ],
      [
        "gap",
        "number",
        "层间距，默认 4px。"
      ],
      [
        "selected / defaultSelected",
        "number | null / number",
        "受控索引或初始选中项，按原始数据从 0 开始。"
      ],
      [
        "onSelect / tooltip",
        "(index: number) => void / boolean",
        "点击、触摸或键盘确认时回调。提示浮层默认开启。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "AuditionFunnel",
        "乐团招募",
        "切换声部，选择选拔阶段查看留存人数。"
      ],
      [
        "FilmFunnel",
        "胶片暗房",
        "调整底片筛选标准，推算最终入选的照片数。"
      ],
      [
        "TrailFunnel",
        "山径接力",
        "比较两条路线，找出完赛人数降幅最大的一站。"
      ]
    ]
  },
  "GaugeChart": {
    "intro": "用指针和色带标示当前读数、目标与安全区间。数值更新时指针和弧线同步移动。",
    "props": [
      [
        "value / min / max",
        "number",
        "当前读数和量程上下界，默认范围 0–100。"
      ],
      [
        "label / color",
        "string",
        "读数说明和主弧颜色。"
      ],
      [
        "bands / goal",
        "readonly GaugeBand[] / number",
        "按实际量程填写色带上界 to 与 color，可设置目标线。"
      ],
      [
        "showTicks / showNeedle / precision",
        "boolean / boolean / number",
        "默认显示刻度与指针，读数默认保留 0 位小数。"
      ],
      [
        "aria-label / empty",
        "string / ReactNode",
        "可访问名称和无有效数据时展示的内容。"
      ],
      [
        "height / animated",
        "number / boolean",
        "绘图区默认 248px。默认平滑过渡，跟随系统减少动态效果设置。"
      ],
      [
        "unit / formatValue",
        "string / (value: number) => string",
        "数值单位和自定义格式。"
      ]
    ],
    "cases": [
      [
        "RailGauge",
        "驾驶模拟",
        "选择运行档位，观察车速变化，在限速前制动。"
      ],
      [
        "TunerGauge",
        "琴弦校音",
        "切换琴弦并微调音分，观察指针回到中央。"
      ],
      [
        "RoverGauge",
        "月面巡游",
        "规划探测车行程，调整负载并预留返航电量。"
      ]
    ]
  },
  "Kanban": {
    "intro": "在各列之间拖动卡片，或在同列调整优先级。用空格键拾起，方向键移动，回车确认，Esc 取消。",
    "props": [
      [
        "columns",
        "readonly KanbanColumn[]",
        "列定义，包含唯一 id、标题 title 和可选标记色 color。"
      ],
      [
        "cards",
        "readonly T[]",
        "每张卡片包含 id、title 和所属列 column，可传 disabled 锁定。"
      ],
      [
        "onChange",
        "(cards: T[], moved: T) => void",
        "放下时返回重新排序的卡片和移动项，保留扩展字段。"
      ],
      [
        "renderCard",
        "(card: T) => ReactNode",
        "自定义卡片正文。"
      ],
      [
        "showCount / empty",
        "boolean / ReactNode",
        "显示各列数量或自定义空列提示。"
      ],
      [
        "disabled / animated",
        "boolean",
        "禁止移动或切换重排动画。"
      ]
    ],
    "cases": [
      [
        "PotteryBoard",
        "陶艺工坊",
        "把器物从拉坯送到上釉和入窑，看看这批作品还差几件。"
      ],
      [
        "ClimbBoard",
        "抱石路线",
        "按挑战进度整理岩点线路，置顶下一条想攀登的路线。"
      ],
      [
        "PitchBoard",
        "选题晨会",
        "新增选题，按采写进度跨列移动，撤销最近一次调整。"
      ]
    ]
  },
  "GanttChart": {
    "intro": "在日期轴上拖动任务条调整开工日，拖动右端改变工期。键盘操作时用左右键平移，按住 Shift 调整天数。",
    "props": [
      [
        "tasks",
        "readonly T[]",
        "任务含 id、title、起始日期 start 和持续天数 duration。可选 progress、color、disabled。"
      ],
      [
        "startDate / days",
        "YYYY-MM-DD / number",
        "时间窗口首日和天数，上限 366 天。跨出窗口的任务只读。"
      ],
      [
        "onChange",
        "(tasks: T[], changed: T) => void",
        "日期或工期更改后，返回新任务列表和调整项。"
      ],
      [
        "dayWidth / markerDate",
        "number / YYYY-MM-DD",
        "日宽为 32 至 96px，默认 36px。可突出显示指定日期。"
      ],
      [
        "showProgress",
        "boolean",
        "显示完成比例，progress 范围为 0 至 100。"
      ],
      [
        "disabled / animated / empty",
        "boolean / boolean / ReactNode",
        "锁定计划、开关动画和空内容。"
      ]
    ],
    "cases": [
      [
        "BloomGantt",
        "花期日历",
        "拖动花期，拉长或缩短色带，寻找百花同开的日子。"
      ],
      [
        "SoundGantt",
        "录音棚排期",
        "调整预约日期和时长，找出同一录音棚的档期冲突。"
      ],
      [
        "TrailGantt",
        "步道修复",
        "更新各段施工进度，切换日期密度，核对开放日。"
      ]
    ]
  },
  "Flowchart": {
    "intro": "拖动节点整理路径。选中起点后点「连线」，再点目标即可连接，重复操作可以断开。",
    "props": [
      [
        "nodes / edges",
        "readonly FlowNode[] / readonly FlowEdge[]",
        "节点含 id、label 和中心坐标 x、y。连线用 from、to 指向节点，可添加 label。"
      ],
      [
        "kind / color / icon",
        "start | step | branch | end",
        "节点内可选类型、颜色和图标。"
      ],
      [
        "onNodesChange / snap",
        "(nodes: FlowNode[]) => void / number",
        "传入回调允许拖动或用方向键移动节点。默认吸附间距 8px。"
      ],
      [
        "onEdgesChange",
        "(edges: FlowEdge[]) => void",
        "传入回调启用工具栏的连线功能。"
      ],
      [
        "selected / defaultSelected / onSelect",
        "string / string / (id: string) => void",
        "受控或初始选中标识，选择节点后触发回调。"
      ],
      [
        "height / grid / toolbar / animated",
        "number / boolean",
        "画布高度、网格背景、工具栏和动效。"
      ]
    ],
    "cases": [
      [
        "KilnFlow",
        "陶窑开炉",
        "逐步模拟烧制，按窑温分流到保温或冷却。"
      ],
      [
        "PatchFlow",
        "声音接线台",
        "从音源接入效果器，再连到音箱，试试断开线路。"
      ],
      [
        "RescueFlow",
        "海龟救护站",
        "拖动节点规划救护路径，修改站名并切换吸附间距。"
      ]
    ]
  },
  "MindMap": {
    "intro": "从中心主题展开分支，点选节点查看细节。用折叠按钮收拢子树，或给所选主题添加新分支。",
    "props": [
      [
        "root",
        "MindNode",
        "根主题包含唯一 id 和 label，children 表示下一级主题，支持 icon 和 color。"
      ],
      [
        "direction",
        "right | down",
        "向右或向下展开分支。"
      ],
      [
        "collapsed / defaultCollapsed",
        "readonly string[]",
        "受控或初始折叠的节点标识。"
      ],
      [
        "onCollapsedChange",
        "(ids: string[]) => void",
        "展开或收起时接收最新折叠标识。"
      ],
      [
        "onAdd",
        "(parentId: string) => void",
        "启用添加分支操作，由外部更新 root。"
      ],
      [
        "selected / defaultSelected / onSelect",
        "string / string / (id: string) => void",
        "受控或初始选中标识，选择节点后触发回调。"
      ],
      [
        "height / grid / toolbar / animated",
        "number / boolean",
        "画布高度、网格背景、工具栏和动效。"
      ]
    ],
    "cases": [
      [
        "TideMap",
        "潮间带笔记",
        "展开岩礁和潮池，在选中的分支记录新物种。"
      ],
      [
        "PlotMap",
        "灯塔谜案",
        "切换构图方向，从线索节点解锁完整故事。"
      ],
      [
        "BrewMap",
        "咖啡风味轮",
        "折叠风味家族，挑选香气，生成一张品鉴卡。"
      ]
    ]
  },
  "TextDiff": {
    "intro": "核对 AI 生成内容和原始字段。新增用下划线、删除用删除线标明，支持并排查看和逐条复核。只展示纯文本。",
    "props": [
      [
        "before / after",
        "string",
        "原文和建议全文。支持换行和空文本。较长内容超出逐字比较预算时，保留共同前后缀，整段标出中间修改。"
      ],
      [
        "view",
        "'inline' | 'split'",
        "行内合并或分栏对照。省略时可在组件内切换。窄屏分栏自动上下排列。"
      ],
      [
        "onAccept",
        "(text: string) => void | false",
        "接受时返回完整的 after 文本。若应用校验不通过，同步返回 false 可保留待核对状态。"
      ],
      [
        "onReject",
        "() => void",
        "选择保留原文时触发。重新核对只恢复选择按钮，不撤回外部保存结果。"
      ],
      [
        "disabled",
        "boolean",
        "禁用处理操作，仍可切换布局查看差异。"
      ],
      [
        "aria-label / className / style",
        "string / string / CSSProperties",
        "设置区域名称、样式类和内联样式。"
      ]
    ],
    "cases": [
      [
        "PolicyDiff",
        "制度审校",
        "切换待审条款，分别接受或保留原文，查看已处理数量与当前结果。"
      ],
      [
        "ReplyDiff",
        "回复草稿",
        "实时编辑客服回复，对照称谓、时间和联络方式变化，确认后装入待发送草稿。"
      ],
      [
        "PublishDiff",
        "发布核对",
        "对照两版更新说明，勾选核对清单解锁操作，复查后可变更决定。"
      ]
    ]
  },
  "List": {
    "intro": "为重复内容提供语义化列表和统一的留白。对会插入、删除或换位的数据，建议传入稳定的 rowKey。",
    "props": [
      [
        "mode",
        "regular | sortable | virtual | grouped | indexed",
        "默认 regular。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "items",
        "readonly T[]",
        "要展示的数据。"
      ],
      [
        "renderItem",
        "(item: T, index: number) => ReactNode",
        "渲染每行内容，外层已提供 li。"
      ],
      [
        "rowKey",
        "(item: T, index: number) => Key",
        "稳定的行标识，默认使用索引。"
      ],
      [
        "header / footer / empty",
        "ReactNode",
        "页头、页脚与空列表提示。"
      ],
      [
        "size",
        "small | middle | large",
        "行间留白，默认为 middle。"
      ],
      [
        "bordered / split / animated",
        "boolean",
        "外框默认关闭，分隔线与换位动画默认开启。"
      ],
      [
        "items / onChange",
        "readonly T[] / (items: T[]) => void",
        "传入有序数据，落下后接收新数组。取消移动不提交。"
      ],
      [
        "rowKey / rowLabel",
        "(item: T) => Key / (item: T) => string",
        "使用稳定且唯一的键，可读名称用于标注移动手柄。"
      ],
      [
        "disabled / animated",
        "boolean",
        "禁用移动或关闭默认重排动画，支持减少动态效果。"
      ],
      [
        "empty / ref",
        "ReactNode / Ref<HTMLDivElement>",
        "空状态与容器引用。"
      ],
      [
        "items / renderItem",
        "readonly T[] / (item: T, index: number) => ReactNode",
        "全部数据与单行渲染函数。需要跨滚动保存的状态应由外层持有。"
      ],
      [
        "height / itemHeight",
        "number",
        "视口高度和固定行高，默认 240px 和 48px。"
      ],
      [
        "overscan",
        "number",
        "可见区上下各额外渲染的行数，默认 3。"
      ],
      [
        "empty",
        "ReactNode",
        "没有数据时的提示，默认「暂无内容」。"
      ],
      [
        "ref / onScroll",
        "Ref<HTMLDivElement> / UIEventHandler",
        "作用于滚动视口，可通过 scrollTo 定位指定行。"
      ],
      [
        "items / groupBy",
        "readonly T[] / (item: T, index: number) => string",
        "同名的行归入一组，按各组首次出现顺序展示。空白组名归入“未分组”。如需字母顺序，先按首字母排序。"
      ],
      [
        "selectedKey / defaultSelectedKey",
        "Key | null",
        "选中行的键或初始键。传 null 表示受控清空，和 onItemSelect 一起使用。"
      ],
      [
        "onItemSelect",
        "(item: T, index: number) => void",
        "点击或用 Enter、空格选中一行，返回原始记录和原数组下标。上下键移动焦点，Home 和 End 跳至首尾。"
      ],
      [
        "disabled / isItemDisabled",
        "boolean / (item: T, index: number) => boolean",
        "禁用列表自带的操作或指定行，保留滚动浏览。自定义行内控件的禁用状态由调用方设置。"
      ],
      [
        "empty / aria-label",
        "ReactNode / string",
        "空数据时的提示内容和列表的无障碍名称。"
      ],
      [
        "expandedGroups / defaultExpandedGroups",
        "readonly string[]",
        "受控或初始展开的组名。默认全部展开，传空数组全部收起。"
      ],
      [
        "onExpandedChange",
        "(groups: string[]) => void",
        "组标题切换后返回新的展开组名数组。"
      ],
      [
        "height",
        "number",
        "滚动区域最大高度，单位为像素。省略时随内容撑开。"
      ],
      [
        "onIndexChange",
        "(group: string) => void",
        "点击或使用键盘跳转时返回目标组名。手动滚动仅更新高亮。"
      ]
    ],
    "cases": [
      [
        "JournalList",
        "阅读清单",
        "收藏文章，筛选收藏并标记阅读状态。"
      ],
      [
        "TrackList",
        "排练曲目",
        "置顶一首曲子，移除曲目后还原曲序。"
      ],
      [
        "ParcelList",
        "寄件清单",
        "添加待寄物品，全部移除后查看空状态。"
      ],
      [
        "SetlistSort",
        "演出曲序",
        "拖动曲目安排开场，切换舞台配色。"
      ],
      [
        "HikeSort",
        "徒步路书",
        "重排途经站，观察路线和里程变化。"
      ],
      [
        "PosterSort",
        "海报图层",
        "调整插画的遮挡关系，锁定满意的顺序。"
      ],
      [
        "ValleyTrain",
        "山野列车",
        "组合八个组件，挑选目的地，安排并下载旅行计划。"
      ],
      [
        "AtlasVirtual",
        "星图索引",
        "浏览一万条模拟记录，快速跳到中段或末尾。"
      ],
      [
        "RosterVirtual",
        "志愿者名册",
        "按姓名查找志愿者，逐个签到。"
      ],
      [
        "SwatchVirtual",
        "色卡档案",
        "切换色系，滚动取色并查看搭配效果。"
      ],
      [
        "FeedbackGroups",
        "调研反馈",
        "按主题整理建议，选择反馈标记已跟进，切换到待办视图查看余量。"
      ],
      [
        "PackingGroups",
        "行前核对",
        "按行李类型分组，折叠后保留勾选结果，联动打包进度。"
      ],
      [
        "ReleaseGroups",
        "版本归档",
        "一次展开一个月份，选中版本查看说明。已下线版本只供查阅。"
      ],
      [
        "ContactIndex",
        "团队通讯录",
        "用首字母快速定位联系人，输入姓名或部门缩小范围，查看分机。"
      ],
      [
        "CityIndex",
        "城市速查",
        "为出发和到达城市分别选址，按地区跳转，自动禁用相同城市。"
      ],
      [
        "ChapterIndex",
        "章节定位",
        "按章节跳转，切换阅读条目同步更新阅读位置和进度。"
      ]
    ]
  },
  "InfiniteScroll": {
    "intro": "滚动到末尾附近时自动请求下一批内容，也可以手动加载。返回加载任务的 Promise，组件会在等待期间阻止重复触发，失败后允许重试。",
    "props": [
      [
        "children",
        "ReactNode",
        "当前已加载的内容。"
      ],
      [
        "hasMore",
        "boolean",
        "是否还有下一批，设为 false 后停止加载。"
      ],
      [
        "onLoadMore",
        "() => Promise<void> | void",
        "追加数据，抛错或 Promise 拒绝时显示重试。"
      ],
      [
        "height / threshold",
        "number",
        "默认视口高 240px，距离底部 48px 时触发。"
      ],
      [
        "auto",
        "boolean",
        "默认自动触发。关闭后可点「加载更多」。"
      ],
      [
        "endMessage",
        "ReactNode",
        "已加载全部数据时的提示。"
      ],
      [
        "ref / onScroll",
        "Ref<HTMLDivElement> / UIEventHandler",
        "作用于内部滚动区。"
      ]
    ],
    "cases": [
      [
        "GardenInfinite",
        "植物图鉴",
        "滚动加载更多植物并收藏喜欢的品种。"
      ],
      [
        "PostInfinite",
        "旅行来信",
        "模拟取信失败，手动重试后继续收取。"
      ],
      [
        "RadioInfinite",
        "深夜电台",
        "切换自动与手动加载，把节目加入待听。"
      ]
    ]
  },
  "Statistic": {
    "intro": "突出展示单个指标，数值变化时平滑过渡。可以根据单位调整精度、千分位或提供自己的格式化函数。",
    "props": [
      [
        "mode",
        "value | trend | distribution",
        "默认 value。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "value",
        "number",
        "目标数值，非有限值显示为破折号。"
      ],
      [
        "title / prefix / suffix",
        "ReactNode",
        "指标标题、数值前缀和后缀。"
      ],
      [
        "precision / locale",
        "number / string",
        "保留 0 到 20 位小数，默认跟随输入精度。地区默认 zh-CN。"
      ],
      [
        "grouping / animated",
        "boolean",
        "分组分隔符和数字动效，默认开启。"
      ],
      [
        "duration",
        "number",
        "过渡时长，默认 620ms。"
      ],
      [
        "formatter / valueStyle",
        "(value: number) => ReactNode / CSSProperties",
        "自定义格式化函数和数值样式。"
      ],
      [
        "series",
        "readonly TrendPoint[]",
        "每项包括 label 和数值 value，按提供的顺序绘制，默认选中最后一项。"
      ],
      [
        "selectedIndex / onPointSelect",
        "number / (index: number) => void",
        "受控索引从 0 开始，指针悬停仅预览，点击、触控、键盘移动时提交。"
      ],
      [
        "lowerIsBetter",
        "boolean",
        "越低越好时开启。改变涨跌颜色含义，箭头仍指示变化方向。"
      ],
      [
        "precision / duration",
        "number",
        "小数位数和数字动画毫秒数。"
      ],
      [
        "animated / grouping",
        "boolean",
        "数字变化动画与千位分隔。"
      ],
      [
        "formatter",
        "(value: number) => ReactNode",
        "自定义输出格式。"
      ],
      [
        "aria-label",
        "string",
        "趋势时点选择控件的名称。"
      ],
      [
        "scores",
        "readonly number[]",
        "每个数值代表一次作答。忽略非整数和越界分数，空数据不计作零分。"
      ],
      [
        "scale",
        "'1-5' | '0-10'",
        "默认 1–5 分。使用 0–10 时零分纳入均值。"
      ],
      [
        "selectedScore / onScoreSelect",
        "number | null / (score: number | null) => void",
        "受控选择分数，传 null 取消选择。"
      ],
      [
        "title / aria-label",
        "string",
        "均值标题及分数组名称。"
      ],
      [
        "readOnly",
        "boolean",
        "只显示分布，禁用筛选。"
      ]
    ],
    "cases": [
      [
        "EnergyStatistic",
        "家庭用电",
        "切换统计周期，查看高峰用电量。"
      ],
      [
        "SeatsStatistic",
        "剧场余座",
        "分层查看余座，临时留位再释放。"
      ],
      [
        "HarvestStatistic",
        "果园采收",
        "采摘不同水果，在克与千克之间换算。"
      ],
      [
        "BookingTrend",
        "预约趋势",
        "切换上午与下午场次，选中某天查看还可预约的座位。"
      ],
      [
        "EnergyTrend",
        "能耗追踪",
        "比较节能改造前后的读数，用键盘查看各时段耗电量。"
      ],
      [
        "WaitTrend",
        "候诊时间",
        "为实时队列补入新读数，观察从零开始、持平和回落。"
      ],
      [
        "CourseDistribution",
        "课程反馈",
        "切换课程，点选分数查看对应的反馈原文。"
      ],
      [
        "ReferralDistribution",
        "推荐意愿",
        "在 0–10 分范围内投票，查看分布并撤回最新一票。"
      ],
      [
        "ReviewDistribution",
        "数据校对",
        "切换量表，观察空数据、超范围值及小数对统计的影响。"
      ]
    ]
  },
  "QRCode": {
    "intro": "把文本或链接在本机编码为 SVG 二维码。保留四个模块宽的白边，使用深色前景。内容越长，建议显示的尺寸越大。",
    "props": [
      [
        "value",
        "string",
        "扫码原文。空内容、超长文本或不完整字符会显示提示。"
      ],
      [
        "size / color",
        "number / string",
        "默认 160px，最小设定值 80px。默认墨色 #192235。"
      ],
      [
        "level",
        "L | M | Q | H",
        "纠错等级，默认 M。等级越高，相同尺寸可容纳的内容越少。"
      ],
      [
        "status",
        "active | loading | expired",
        "默认为 active，加载或过期时移除原码。"
      ],
      [
        "onRefresh",
        "() => void",
        "提供回调后，过期状态显示刷新按钮。"
      ],
      [
        "ref / aria-label",
        "Ref<SVGSVGElement> / string",
        "有效时指向可导出的 SVG，默认可访问名称为「二维码」。"
      ]
    ],
    "cases": [
      [
        "PaperMuseum",
        "纸上美术馆",
        "组合八个组件，拖动调整画幅、选画收藏，下载专属导览卡。"
      ],
      [
        "NoteQR",
        "便笺传递",
        "写一张多行便笺，选取墨色并下载二维码。"
      ],
      [
        "EntryQR",
        "访客通行",
        "模拟参观码过期、加载和刷新。"
      ],
      [
        "MeetQR",
        "活动分享",
        "选择活动，决定扫码时是否包含准备事项。"
      ]
    ]
  },
  "Watermark": {
    "intro": "在内容上平铺文字，保持下层控件可操作。水印只提供视觉标识，隐藏水印不会改变原始文件或访问权限。",
    "props": [
      [
        "content",
        "string | readonly string[]",
        "平铺的文字，支持数组和换行。"
      ],
      [
        "rotate / opacity",
        "number",
        "旋转角度默认 -22 度，不透明度默认 0.14，范围 0 到 1。"
      ],
      [
        "color / fontSize",
        "string / number",
        "默认跟随正文色。字号为 8 到 48px，默认 14px。"
      ],
      [
        "gap",
        "readonly [number, number]",
        "水平和垂直间距，默认 [48, 36]，单位 px。"
      ],
      [
        "visible",
        "boolean",
        "控制标识的显隐，默认显示。"
      ],
      [
        "children",
        "ReactNode",
        "被覆盖的内容，仍支持点击、输入与滚动。"
      ]
    ],
    "cases": [
      [
        "PosterWatermark",
        "海报打样",
        "切换样张标识，调整深浅并对照原稿。"
      ],
      [
        "DraftWatermark",
        "校样批注",
        "隔着水印勾选校对项，查看稿件状态变化。"
      ],
      [
        "TeamWatermark",
        "分发样张",
        "切换收件人和版次，检查双行署名与间距。"
      ]
    ]
  },
  "Table": {
    "intro": "用列定义控制单元格。试试筛选、勾选、批量操作、固定列、拖拽排序、调整列宽和合计。",
    "props": [
      [
        "mode",
        "regular | tree | editable | virtual",
        "默认 regular。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "stickyHeader / maxHeight",
        "boolean / number | string",
        "限制滚动区高度时默认固定表头。单独开启 stickyHeader 时高度上限为 360px。"
      ],
      [
        "columns[].fixed",
        "left | right",
        "将列放在对应一侧，支持多列与百分比宽度。剩余空间不足 80px 时释放固定列，避免遮挡。"
      ],
      [
        "rowSelection",
        "boolean | TableRowSelection<T>",
        "启用行选择。可配置 label(row) 和 disabled(row)。表头只切换当前可见且可选的行。"
      ],
      [
        "rowSelection.selectedKeys / defaultSelectedKeys",
        "readonly Key[]",
        "受控或初始选中键。翻页、筛选保留其他行的选择，取消选择清空所有键。"
      ],
      [
        "rowSelection.onChange",
        "(keys: Key[], rows: T[]) => void",
        "返回全部选中键和当前 rows 中选中的可用行。跨页处理请使用 keys。"
      ],
      [
        "rowSelection.actions",
        "(selected: T[], clear: () => void) => ReactNode",
        "已选时显示批量操作。selected 包含当前传入数据中被筛选隐藏的选中行，调用 clear 取消全部选择。"
      ],
      [
        "columns[].filter",
        "(row: T) => string",
        "提取候选值。同列多选取并集，不同列取交集。超过六项时可搜索。"
      ],
      [
        "filters / defaultFilters / onFiltersChange",
        "TableFilters / TableFilters / (next: TableFilters) => void",
        "按列 key 保存字符串数组。空数组表示不限，先筛选再排序和计算汇总。"
      ],
      [
        "columns[].group",
        "string",
        "相邻同名列自动形成一组。跨越固定区域时拆分，不分组的列占两行。"
      ],
      [
        "columns[].span",
        "(row, index, visible) => { rowSpan?: number, colSpan?: number } | undefined",
        "按当前可见顺序在起始单元格指定跨度，覆盖的单元格会自动跳过。合并止于最后一行、固定区边界或已占用单元格。"
      ],
      [
        "columns[].summary",
        "(visible: readonly T[]) => ReactNode",
        "按筛选排序后的全部可见行计算表尾，可同时显示标签、计数、总额。"
      ],
      [
        "reorderable / columnOrder / onColumnOrderChange",
        "boolean / readonly string[] / (keys: string[]) => void",
        "拖动列把手或按左右方向键调序，只在同一固定区内移动。传入列键数组控制顺序。"
      ],
      [
        "resizable / columnWidths / onColumnWidthsChange",
        "boolean / Record<string, number> / (widths: Record<string, number>) => void",
        "拖动分隔线或按左右方向键调整列宽，按住 Shift 加大步长，双击或按 Enter 恢复。按列键保存像素宽度。"
      ],
      [
        "columns[].minWidth / maxWidth",
        "number / number",
        "调整列宽时可设置像素范围，默认 88 至 960。"
      ],
      [
        "rows / rowKey",
        "readonly T[] / (row: T) => Key",
        "每行提供唯一且稳定的标识。排序时跟踪行位置，保留该行内的控件状态。"
      ],
      [
        "columns",
        "readonly TableColumn<T>[]",
        "每列配置 key、title 和 render(row)，可指定 align 和 width。"
      ],
      [
        "columns[].sort",
        "(a: T, b: T) => number",
        "按比较函数排序当前传入的行。和分页一起使用时，如需全局排序，请先排序再截取当前页。"
      ],
      [
        "density / empty",
        "regular | compact / ReactNode",
        "常规或紧凑间距。没有记录时显示自定义内容。"
      ],
      [
        "aria-label",
        "string",
        "为表格提供有意义的名称。"
      ],
      [
        "columnSettings / hiddenColumns / defaultHiddenColumns",
        "boolean / readonly string[]",
        "列设置即时切换可见列，至少保留一列。隐藏列保留原位置、宽度及筛选条件。"
      ],
      [
        "onHiddenColumnsChange",
        "(keys: string[]) => void",
        "按列键同步隐藏状态，适用于权限变化后的展示设置。隐私字段应从数据源移除。"
      ],
      [
        "renderExpanded / expandedKeys / defaultExpandedKeys",
        "(row: T) => ReactNode / readonly Key[]",
        "按行键显示详情，可在表格内部放入子表、摘要或操作。"
      ],
      [
        "onExpandedKeysChange",
        "(keys: Key[]) => void",
        "更新展开行键，排序后保持对应记录。"
      ],
      [
        "manualSorting",
        "boolean",
        "服务端或外部分页时开启。保留排序交互与列标题指示，表格按传入顺序展示，不对单页再次排序。"
      ],
      [
        "multiSort / sortOrders / defaultSortOrders",
        "boolean / readonly SortOrder[]",
        "依次点击列标题指定优先级，每列按升序、降序、取消循环。SortOrder 包含 key 和 direction（ascending 或 descending）。"
      ],
      [
        "onSortOrdersChange",
        "(next: SortOrder[]) => void",
        "返回按优先级排列的排序条件，便于联动服务端查询。"
      ],
      [
        "viewManager",
        "boolean | { views?, defaultViews?, onChange? }",
        "保存、覆盖、恢复或删除多个视图。每项为 { name, value }，value 包含列序、宽度、隐藏列、筛选、排序和行高。默认保存在本次挂载中，可通过 views 与 onChange 持久化。"
      ],
      [
        "cellSelection / onCellSelectionChange",
        "boolean / (range?: TableCellRange) => void",
        "拖动、Shift 加方向键或点扩展选区选择矩形，支持复制和 Esc 清除。范围含 rowKeys、columnKeys 及从零起算的 rowStart、rowEnd、columnStart、columnEnd。"
      ],
      [
        "rows / columns",
        "readonly T[] / readonly TableColumn<T>[]",
        "根行数据和列定义，第一列显示展开控件。"
      ],
      [
        "rowKey / rowLabel",
        "(row: T) => Key / (row: T) => string",
        "全树唯一的标识，以及展开按钮使用的易读行名。"
      ],
      [
        "getChildren",
        "(row: T) => readonly T[] | undefined",
        "默认读取每行的 children。"
      ],
      [
        "expandedKeys / defaultExpandedKeys",
        "readonly Key[]",
        "受控或初始展开的行标识，默认收起。"
      ],
      [
        "onExpandedChange",
        "(keys: Key[]) => void",
        "展开和收起时返回下一组键。"
      ],
      [
        "ref",
        "Ref<HTMLTableElement>",
        "指向原生表格。"
      ],
      [
        "rows / onChange",
        "readonly T[] / (rows: T[]) => void",
        "传入数据并接收更新后的完整数组，保存成功后由调用方更新。"
      ],
      [
        "onEditingChange",
        "(editing: boolean) => void",
        "进入和离开单元格编辑时触发，可用于暂停提交外层表单。"
      ],
      [
        "columns[].validate",
        "(text: string, row: T) => string | undefined",
        "返回错误说明可阻止保存。"
      ],
      [
        "disabled",
        "boolean",
        "锁定整张表的编辑功能。"
      ],
      [
        "pasteable",
        "boolean",
        "开启选区和批量粘贴。按当前可见行列顺序映射制表符分隔的数据，单值可填满选区。选择起点后按 Ctrl / ⌘ + V，按 Enter 或点铅笔单独编辑。"
      ],
      [
        "rowKey",
        "(row: T) => Key",
        "每行唯一的稳定标识，用于定位与更新。"
      ],
      [
        "height / rowHeight",
        "number",
        "默认视窗 248px、行高 44px。请保持每行等高。"
      ],
      [
        "overscan / minWidth",
        "number",
        "默认前后各缓冲 3 行。指定最小表宽后，窄屏可横向滚动。"
      ],
      [
        "onRangeChange",
        "(start, end, first) => void",
        "返回可视范围的零基起始索引、结束索引（不含）和首条可见数据。"
      ],
      [
        "empty",
        "ReactNode",
        "无记录时展示的内容。"
      ]
    ],
    "cases": [
      [
        "FileLibrary",
        "团队文件",
        "切换目录、添加文件和撤销移除"
      ],
      [
        "ProjectTable",
        "项目进度",
        "排序并更新项目状态"
      ],
      [
        "MemberTable",
        "成员权限",
        "批量调整成员权限"
      ],
      [
        "SearchTable",
        "资源搜索",
        "按关键字筛选，体验空状态"
      ],
      [
        "DispatchTable",
        "配送调度",
        "勾选待派订单，按站点筛选并批量派送，已签收的订单自动锁定。"
      ],
      [
        "StockTable",
        "仓库盘点",
        "横向对照多个仓库时固定货品与总计，向下滚动时保留表头。"
      ],
      [
        "LayoutTable",
        "航班看板",
        "拖动列把手和分隔线，或用方向键调整顺序和宽度，一键恢复布局。"
      ],
      [
        "LedgerTable",
        "门店账簿",
        "按城市和渠道组合筛选，查看分组表头下随结果变化的汇总。"
      ],
      [
        "SettlementTable",
        "工时结算",
        "按项目纵向合并相同项，横向合并小计标签，切换项目核对工时。"
      ],
      [
        "TableWorkspaces",
        "我的工作视图",
        "组合多列排序，隐藏低频字段，展开项目详情。保存不同列宽、行高与筛选条件并来回切换。"
      ],
      [
        "ForestTable",
        "森林样地",
        "展开林带和样方，按株数比较同层记录。"
      ],
      [
        "StudioTable",
        "工作室文件",
        "收藏作品并筛选，保留上层文件夹。"
      ],
      [
        "OrchestraTable",
        "乐团编制",
        "展开声部，查看仍需补齐的乐手。"
      ],
      [
        "RecipeTable",
        "烘焙配方",
        "调整材料重量，验证数值并查看配方变化。"
      ],
      [
        "RelayTable",
        "接力名单",
        "编辑队员姓名，锁定名单后停止编辑。"
      ],
      [
        "ReadingTable",
        "阅读计划",
        "编辑每日分钟数，试试取消和保存。"
      ],
      [
        "TablePasteGrid",
        "批量更新排班",
        "选择矩形区域，粘贴多行工时，逐格检查数值与每天总工时。整批通过后一次写入。"
      ],
      [
        "StarTable",
        "巡天星表",
        "浏览三万条模拟星表数据，定位末行并按星等排序。"
      ],
      [
        "DiveTable",
        "深海采样",
        "按深度定位采样点，筛选低温记录。"
      ],
      [
        "FrameTable",
        "胶片索引",
        "从一万帧胶片中收藏想要的画面。"
      ]
    ]
  },
  "Masonry": {
    "intro": "把不同高度的卡片依次放入最短一列。容器变宽、图片载入或内容展开时自动重排，键盘顺序与源数据一致。",
    "props": [
      [
        "children",
        "ReactNode",
        "每个子项占一个位置。筛选或排序时请为每项指定稳定的 key。"
      ],
      [
        "columns",
        "number",
        "指定列数，最多 24 列。省略后随容器宽度变化。"
      ],
      [
        "minColumnWidth",
        "number",
        "自动布局的参考列宽，默认 156px。"
      ],
      [
        "gap",
        "number",
        "横向与纵向间隔，默认 12px。"
      ],
      [
        "animated",
        "boolean",
        "默认开启动画，跟随系统减少动态效果偏好。"
      ],
      [
        "ref",
        "Ref<HTMLDivElement>",
        "指向外层容器。"
      ]
    ],
    "cases": [
      [
        "PrintWorkshop",
        "版画工坊",
        "挑一幅版画，制作带活动时段和手写落款的邀请函。"
      ],
      [
        "PoemWall",
        "诗句墙",
        "展开诗笺读全文，切换栏数观察卡片移动。"
      ],
      [
        "IdeaWall",
        "灵感便笺",
        "新建或移除彩色便笺，观察空位自动补齐。"
      ],
      [
        "PostcardWall",
        "旅行相册",
        "按风景分类筛选画片，收藏喜欢的目的地。"
      ]
    ]
  },
  "Calendar": {
    "intro": "在常驻月视图中查看日期标记，按方向键移动焦点，回车选定日期。可限制可选范围，联动当天的安排。",
    "props": [
      [
        "mode",
        "date | schedule",
        "默认 date。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "value / defaultValue",
        "string",
        "当前或初始日期，使用 YYYY-MM-DD。"
      ],
      [
        "onChange",
        "(day: string) => void",
        "选中可用日期时返回日期字符串。"
      ],
      [
        "marks",
        "Readonly<Record<string, string>>",
        "以日期为键，标注安排并提供读屏说明。"
      ],
      [
        "min / max",
        "string",
        "可选日期的起止边界，包含首尾两日。"
      ],
      [
        "disabled",
        "boolean",
        "禁用翻月与选日。"
      ],
      [
        "name / form",
        "string",
        "设置表单字段名及所属表单。"
      ],
      [
        "events",
        "readonly ScheduleEvent[]",
        "每项包含唯一字符串 id、标题 title、开始 start 与结束 end。支持 location、description 和 tone，色调可选 primary、info、success、warning、danger。"
      ],
      [
        "start / end",
        "string",
        "格式为 YYYY-MM-DDTHH:mm 或 YYYY-MM-DD HH:mm，不转换时区。两端都只写日期时表示全天，结束时刻不计入占用。无效时间或重复标识会被跳过并提示。"
      ],
      [
        "value / defaultValue / onChange",
        "string / string / (date: string) => void",
        "选中日期为 YYYY-MM-DD。未传入时定位到所选事件或首项事件，没有安排时显示今天。"
      ],
      [
        "view / defaultView / onViewChange",
        "ScheduleView / ScheduleView / (view: ScheduleView) => void",
        "可选 year、month、week、day、resources，默认周视图，每周从周一开始。"
      ],
      [
        "selectedId / defaultSelectedId / onEventSelect",
        "string | null / string | null / (event: ScheduleEvent | null) => void",
        "选中事件会展示时间、地点和说明，清空选择时传 null。"
      ],
      [
        "onSlotSelect",
        "(slot: ScheduleSlot) => void",
        "传入回调启用空白整点时段和新增按钮，返回一小时的 start 与 end。部分占用的时段不可新增，实际写入由调用方完成。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用日历操作，或自定义读屏名称。"
      ],
      [
        "resources",
        "readonly string[]",
        "资源视图按日程 location 分列。可预设空闲资源，点空位时 onSlotSelect 同时返回场地。"
      ],
      [
        "onEventMove",
        "(next, previous) => void",
        "开放周、日和资源视图的非全天事件拖动。Alt + 上下键微调 15 分钟，左右切换日期或资源。宿主负责更新 events。"
      ],
      [
        "onConflict",
        "(next, conflict) => void",
        "同资源时间重叠时提示并拦截移动，首尾相接允许。"
      ]
    ],
    "cases": [
      [
        "SeaPost",
        "海风邮局",
        "写寄语、选邮戳和纪念日期，生成明信片"
      ],
      [
        "AgendaCalendar",
        "日程安排",
        "查看当天任务，标记进度"
      ],
      [
        "PracticeCalendar",
        "练习打卡",
        "记录练习并回顾打卡日期"
      ],
      [
        "ShowCalendar",
        "展览日历",
        "选择有余位的展览场次并预约"
      ],
      [
        "StudioSchedule",
        "工作室排期",
        "按周查看并行会议，点选空白小时添加预约，也可撤销临时预约。"
      ],
      [
        "CampusSchedule",
        "校园活动月历",
        "按类别筛选全天活动，切换日期，查看跨日展览与活动地点。"
      ],
      [
        "ShiftSchedule",
        "交接班时间轴",
        "按天检查跨夜班次和交接时段，选择日程后记录交接状态。"
      ],
      [
        "YearPlanner",
        "年度制作计划",
        "查看全年忙闲分布和每月日程数，点击进入月视图。"
      ],
      [
        "ResourcePlanner",
        "场地排期与冲突检查",
        "按场地分栏，跨列拖动或键盘调整预约，支持撤销。"
      ]
    ]
  },
  "Descriptions": {
    "intro": "成组展示名称与内容，适合个人资料、行程和参数。支持跨列与自定义内容，窄容器自动减少列数。",
    "props": [
      [
        "items",
        "readonly DescriptionItem[]",
        "每项含 label 和 value，可指定稳定 key 和跨列数 span。"
      ],
      [
        "columns",
        "1 | 2 | 3",
        "默认两列。小于 560 像素最多两列，小于 360 像素显示一列。"
      ],
      [
        "layout",
        "'horizontal' | 'vertical'",
        "默认左右排布，也可将标签置于内容上方。"
      ],
      [
        "bordered",
        "boolean",
        "显示字段边框和分隔线。"
      ],
      [
        "title / extra",
        "ReactNode",
        "标题和右侧操作区。"
      ],
      [
        "emptyText",
        "ReactNode",
        "缺少内容时的占位，默认显示破折号，数字 0 会保留。"
      ]
    ],
    "cases": [
      [
        "MemberDescriptions",
        "成员档案",
        "切换成员，按需显示联系方式"
      ],
      [
        "LensDescriptions",
        "拍摄参数",
        "切换风景照片，展开镜头信息"
      ],
      [
        "TrainDescriptions",
        "列车行程",
        "预览备选车次并确认更换"
      ]
    ]
  },
  "Countdown": {
    "intro": "以秒为单位倒数，只有发生变化的数字会翻动。暂停保留剩余时间，切回页面时根据结束时间重新计算。",
    "props": [
      [
        "duration",
        "number",
        "总秒数。改变秒数或 React key 可重新开始。"
      ],
      [
        "running",
        "boolean",
        "默认为 true。传入 false 暂停，恢复为 true 时继续。"
      ],
      [
        "format",
        "'mm:ss' | 'hh:mm:ss' | 'seconds'",
        "默认显示累计分钟和秒。"
      ],
      [
        "onTick",
        "(remaining: number) => void",
        "剩余整秒变化时触发。"
      ],
      [
        "onFinish",
        "() => void",
        "倒数结束时触发一次。"
      ]
    ],
    "cases": [
      [
        "TeaCountdown",
        "泡茶计时",
        "按茶叶设置冲泡时长，随时暂停"
      ],
      [
        "StageCountdown",
        "上台预备",
        "倒数后打开演讲提示卡"
      ],
      [
        "QuizCountdown",
        "限时答题",
        "倒数内选择答案并查看解析"
      ]
    ]
  },
  "Tree": {
    "intro": "用树形结构浏览层级。点击箭头只切换展开状态，点击名称选择节点。上下键移动焦点，左右键展开、收起或进入相邻层级。",
    "props": [
      [
        "mode",
        "regular | draggable | checkable | organization",
        "默认 regular。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "items",
        "readonly TreeNode[]",
        "节点包含全树唯一的 value、label 和可选的 children、icon、disabled。"
      ],
      [
        "value / defaultValue",
        "string",
        "当前选中或初始选中节点的 value。"
      ],
      [
        "onChange",
        "(value: string) => void",
        "选择后返回节点标识。"
      ],
      [
        "expanded / defaultExpanded",
        "readonly string[]",
        "指定展开中的分支，或只设置初始展开值。"
      ],
      [
        "onExpandedChange",
        "(values: string[]) => void",
        "展开状态变化时返回所有已展开的节点标识。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "禁用整棵树，或为树指定可访问名称。"
      ],
      [
        "items[].lazy / loadChildren",
        "boolean / (node, signal) => Promise<TreeNode[]>",
        "首次展开时加载子节点，成功后复用，失败可重试。"
      ],
      [
        "virtual / height",
        "boolean / number",
        "只渲染可视区域和缓冲行，默认虚拟视口高 280px。"
      ],
      [
        "editable / copyable",
        "boolean",
        "允许重命名和复制整棵子树。F2 编辑，Enter 保存，Esc 取消，Ctrl / ⌘ + D 复制。"
      ],
      [
        "onItemsChange",
        "(items: TreeNode[]) => void",
        "编辑或复制后返回新树，写回 items 即可保存。"
      ],
      [
        "items / onChange",
        "readonly TreeNode[] / (items: TreeNode[]) => void",
        "value 全树唯一。存在 children 的节点可接收子项，空文件夹传空数组。"
      ],
      [
        "disabled / animated",
        "boolean",
        "禁用移动或关闭默认重排动画，支持减少动态效果。"
      ],
      [
        "empty / ref",
        "ReactNode / Ref<HTMLDivElement>",
        "空状态与容器引用。"
      ],
      [
        "checkStrictly",
        "boolean",
        "默认 false。开启时父子节点独立选择，父节点不再显示半选。"
      ],
      [
        "searchable / searchPlaceholder",
        "boolean / string",
        "默认支持按名称搜索。命中父节点时保留整个分支。按方向键进入结果，Esc 清除搜索。搜索时的展开操作只在当前搜索内生效。"
      ],
      [
        "name / form",
        "string / string",
        "为每个已勾选且可用的节点提交同名字段。表单重置时恢复非受控初值。"
      ],
      [
        "description",
        "(node: TreeNode) => ReactNode",
        "在名称下显示岗位、职责等补充内容。可通过节点 icon 自定义头像或部门图标。"
      ]
    ],
    "cases": [
      [
        "FileTree",
        "项目文件",
        "切换目录，预览文件内容"
      ],
      [
        "TeamTree",
        "团队名录",
        "按部门查看团队成员"
      ],
      [
        "GuideTree",
        "课程目录",
        "查看章节并更新学习进度"
      ],
      [
        "LazyLibrary",
        "按需展开资料库",
        "首次打开目录加载子节点，收起再展开时复用已加载内容。"
      ],
      [
        "VirtualArchive",
        "大型归档目录",
        "在上万条记录中滚动，使用 Home 和 End 跳转首尾。"
      ],
      [
        "EditDirectory",
        "维护目录结构",
        "重命名节点或复制整个分支，原始节点保持独立。"
      ],
      [
        "ChaptersTree",
        "绘本目录",
        "整理卷与章节，把故事移动到另一卷。"
      ],
      [
        "ArchiveTree",
        "灵感归档",
        "把散落的素材放进文件夹，核对条目数量。"
      ],
      [
        "CastTree",
        "剧组分工",
        "调整小组成员，保留已锁定的分工。"
      ],
      [
        "PermissionTree",
        "角色权限",
        "切换角色，按模块批量授权，保留系统锁定的权限并保存调整。"
      ],
      [
        "ShipmentTree",
        "分仓备货",
        "从不同仓库选取物料，搜索货品并汇总待发件数和重量。"
      ],
      [
        "SubscriptionTree",
        "消息订阅",
        "按独立节点订阅汇总与明细，提交或重置表单。"
      ],
      [
        "StudioOrg",
        "工作室名录",
        "浏览各组成员和岗位，集中展开或收起部门，查看联系方式。"
      ],
      [
        "ShiftOrg",
        "值班调度",
        "切换早晚班，在当班人员中指定联络人。"
      ],
      [
        "CouncilOrg",
        "审批路径",
        "选择申请部门，查看逐级复核路径，沿层级返回上级。"
      ]
    ]
  },
  "Collapse": {
    "intro": "按主题组织长内容。展开多个分组来对照信息，或开启手风琴模式逐个阅读。收起面板时保留内部表单的编辑状态。",
    "props": [
      [
        "items",
        "readonly CollapseItem[]",
        "每项提供唯一 value、标题 title、内容 content，可设置 disabled。"
      ],
      [
        "value / defaultValue",
        "readonly string[]",
        "处于展开状态的标识列表，默认全部收起。"
      ],
      [
        "accordion",
        "boolean",
        "开启后最多同时展开一个面板。"
      ],
      [
        "onChange",
        "(values: string[]) => void",
        "返回更新后的展开项列表。"
      ]
    ],
    "cases": [
      [
        "HelpCollapse",
        "常见问题",
        "搜索问题，展开查看答案"
      ],
      [
        "ProfileCollapse",
        "个人资料",
        "切换分组，保留编辑草稿"
      ],
      [
        "ReviewCollapse",
        "验收清单",
        "逐组核对，展开或收起全部"
      ]
    ]
  },
  "EventTimeline": {
    "intro": "按时间串联事件，支持图标、说明、操作和当前节点。试试倒序排列或筛选里程碑，观察同一条记录如何移动到新位置。",
    "props": [
      [
        "items",
        "readonly TimelineItem[]",
        "每个节点提供稳定的 key 与 title，可添加 time、description 和 icon。"
      ],
      [
        "items[].tone",
        "'neutral' | 'primary' | 'success' | 'warning' | 'danger'",
        "指定节点颜色，配合文字说明状态。"
      ],
      [
        "items[].current",
        "boolean",
        "高亮正在进行的事件并标记当前步骤。"
      ],
      [
        "reverse",
        "boolean",
        "反向显示，保留原数组顺序。"
      ],
      [
        "timePosition",
        "'inline' | 'above'",
        "时间默认与标题并列，也可显示在标题上方。"
      ]
    ],
    "cases": [
      [
        "VersionTimeline",
        "版本记录",
        "切换时间顺序，只看重要修订"
      ],
      [
        "AgendaTimeline",
        "日程打卡",
        "完成练习，跟随当前节点或撤销"
      ],
      [
        "IncidentTimeline",
        "故障恢复",
        "逐步排查、模拟回滚与验证恢复"
      ]
    ]
  },
  "Carousel": {
    "intro": "拖动、点击箭头或用左右键翻页。试试云上画廊，收藏一幅作品，沿参观足迹回看，也可以从通知中撤销移除。",
    "props": [
      [
        "items",
        "readonly CarouselItem[]",
        "每张提供 label 与 content，允许传入稳定的 key。"
      ],
      [
        "current / defaultCurrent",
        "number",
        "当前页或初始页，索引从 0 开始。"
      ],
      [
        "onChange",
        "(index: number) => void",
        "换页时返回目标下标。"
      ],
      [
        "loop",
        "boolean",
        "默认首尾相接，关闭后在两端禁用对应箭头。"
      ],
      [
        "showDots",
        "boolean",
        "默认显示指示点，关闭或多于五张时改用页码。"
      ],
      [
        "autoPlay / interval",
        "boolean / number",
        "默认手动播放。开启后间隔默认 5000 毫秒，最短 1500 毫秒。"
      ]
    ],
    "cases": [
      [
        "CloudGallery",
        "云上画廊",
        "切换展品、收藏作品和回看足迹"
      ],
      [
        "TravelCarousel",
        "旅行画册",
        "翻阅山海插画，收藏旅行目的地"
      ],
      [
        "GuideCarousel",
        "入门指引",
        "逐页了解操作，再次查看引导"
      ],
      [
        "PaletteCarousel",
        "配色轮播",
        "暂停自动播放，应用或还原配色"
      ]
    ]
  },
  "AudioPlayer": {
    "intro": "在自定义控制栏中播放音乐，拖动进度定位、调节音量和倍速。播放时显示动态节拍提示。",
    "props": [
      [
        "src / title",
        "string",
        "媒体地址和播放标题。示例媒体可从 yuani/media 导入。"
      ],
      [
        "subtitle",
        "string",
        "作者、片长或其他说明。"
      ],
      [
        "preload",
        "none | metadata | auto",
        "预载策略，默认为 metadata。"
      ],
      [
        "defaultVolume / defaultMuted",
        "number / boolean",
        "初始音量 0 到 1，默认 1，初始不静音。"
      ],
      [
        "defaultRate",
        "number",
        "初始倍速可选 0.5、0.75、1、1.25、1.5、2。"
      ],
      [
        "loop / onLoopChange",
        "boolean / (loop: boolean) => void",
        "省略 loop 时内部管理循环状态。传入时请在回调中更新。"
      ],
      [
        "onPlay / onPause / onEnded",
        "() => void",
        "播放、暂停与自然结束时通知。"
      ],
      [
        "onTimeUpdate",
        "(seconds: number) => void",
        "媒体时间更新，单位为秒。"
      ],
      [
        "onError",
        "(error: MediaError | null) => void",
        "媒体加载失败时调用，支持重试。"
      ],
      [
        "disabled",
        "boolean",
        "禁用控件并暂停播放。"
      ],
      [
        "artwork",
        "ReactNode",
        "标题旁的封面或装饰图形。"
      ],
      [
        "ref",
        "Ref<HTMLAudioElement>",
        "指向原生音频元素，可读取或修改 currentTime。"
      ]
    ],
    "cases": [
      [
        "RecordShelf",
        "唱片架",
        "挑选一张唱片，播放时观察唱片转动和唱针落下。"
      ],
      [
        "SoundMarks",
        "声音书签",
        "在喜欢的片段添加书签，点按书签回听。"
      ],
      [
        "LoopPractice",
        "听音练习",
        "设置起止点，循环练习指定小节。"
      ]
    ]
  },
  "VideoPlayer": {
    "intro": "播放带配乐和定时字幕的短片。自定义进度、倍速和全屏控制支持键盘操作，播放由用户主动触发。",
    "props": [
      [
        "src / title",
        "string",
        "媒体地址和播放标题。示例媒体可从 yuani/media 导入。"
      ],
      [
        "subtitle",
        "string",
        "作者、片长或其他说明。"
      ],
      [
        "preload",
        "none | metadata | auto",
        "预载策略，默认为 metadata。"
      ],
      [
        "defaultVolume / defaultMuted",
        "number / boolean",
        "初始音量 0 到 1，默认 1，初始不静音。"
      ],
      [
        "defaultRate",
        "number",
        "初始倍速可选 0.5、0.75、1、1.25、1.5、2。"
      ],
      [
        "loop / onLoopChange",
        "boolean / (loop: boolean) => void",
        "省略 loop 时内部管理循环状态。传入时请在回调中更新。"
      ],
      [
        "onPlay / onPause / onEnded",
        "() => void",
        "播放、暂停与自然结束时通知。"
      ],
      [
        "onTimeUpdate",
        "(seconds: number) => void",
        "媒体时间更新，单位为秒。"
      ],
      [
        "onError",
        "(error: MediaError | null) => void",
        "媒体加载失败时调用，支持重试。"
      ],
      [
        "disabled",
        "boolean",
        "禁用控件并暂停播放。"
      ],
      [
        "poster",
        "string",
        "视频加载前显示的封面地址。"
      ],
      [
        "captions / defaultCaptions",
        "readonly MediaCue[] / boolean",
        "按秒传入 start、end、text。有字幕时默认显示，可随时切换。"
      ],
      [
        "ref",
        "Ref<HTMLVideoElement>",
        "指向原生视频元素。支持全屏的浏览器提供全屏按钮。"
      ]
    ],
    "cases": [
      [
        "FireflyCinema",
        "萤火放映室",
        "重排片单、试听配乐、编辑字幕和片尾，保存专属放映单。"
      ],
      [
        "LakeFilm",
        "月下行舟",
        "切换双语字幕，按章节回看湖上夜航。"
      ],
      [
        "TrainFrames",
        "晴空列车",
        "暂停并逐帧观察列车，标记喜欢的画面。"
      ],
      [
        "FilmShelf",
        "随身影院",
        "切换内置影片或导入本地视频，记录播放位置。"
      ]
    ]
  },
  "JsonViewer": {
    "intro": "逐层检查 JSON 对象与数组，搜索键名或值时自动显示父级路径。选中节点即可复制 JSON 值或指向它的路径。",
    "props": [
      [
        "value",
        "unknown",
        "传入已解析的 JSON 值。最多 2,000 个节点、24 层嵌套、20 万字符，键名最多 1,024 字符。循环引用或不支持的值会显示提示。"
      ],
      [
        "defaultExpandedDepth",
        "number",
        "默认展开前两层，传 0 仅显示根节点。上下键移动，左右键展开或收起，Home 和 End 跳至首尾。"
      ],
      [
        "searchable / copyable",
        "boolean",
        "默认显示搜索与复制工具。搜索不区分大小写。复制操作需要浏览器允许访问剪贴板。"
      ],
      [
        "onSelect",
        "(path: string, value: unknown) => void",
        "选中时返回 JSON Pointer 路径及原值。根路径为空字符串，键名中的 ~ 与 / 会编码为 ~0 和 ~1。"
      ],
      [
        "maxHeight / aria-label",
        "number / string",
        "树区最大高度默认 360 像素。可设置便于读屏识别的名称。"
      ]
    ],
    "cases": [
      [
        "ParcelJson",
        "物流追踪",
        "切换包裹，沿轨迹展开数组，复制某个站点的状态。"
      ],
      [
        "ThemeJson",
        "主题变量",
        "切换亮色与夜间配置，点选颜色字段查看对应色样。"
      ],
      [
        "InspectJson",
        "响应检查",
        "粘贴并解析 JSON，修复错误后再检查嵌套的响应字段。"
      ]
    ]
  },
  "DiffViewer": {
    "intro": "逐行对比两份文本。并排核对旧版和新版，切换行内模式查看增删，按变更块跳转或展开省略的上下文。",
    "props": [
      [
        "before / after",
        "string / string",
        "按纯文本比较，统一换行符并保留末尾空行。每份最多 1,500 行、10 万字符，超限时提示分段。"
      ],
      [
        "beforeLabel / afterLabel",
        "string / string",
        "两个版本的名称，默认显示修改前和修改后。"
      ],
      [
        "view / defaultView",
        "split | inline",
        "受控布局或初始布局，默认并排 split。inline 将旧行和新行排在同一栏。"
      ],
      [
        "onViewChange",
        "(next: \"split\" | \"inline\") => void",
        "切换布局时回调。受控使用时请将新值传回 view。"
      ],
      [
        "collapseUnchanged / contextLines",
        "boolean / number",
        "默认折叠未变化的长段落，每处前后各保留 2 行。设为 false 展示全部内容。"
      ],
      [
        "maxHeight / aria-label",
        "number / string",
        "对比区最大高度默认 380 像素。为多组对比指定不同的读屏名称。"
      ]
    ],
    "cases": [
      [
        "RevisionDiff",
        "编辑校样",
        "检查活动通知的费用和日期变更，逐处核对后接受修订。"
      ],
      [
        "ReleaseDiff",
        "配置变更",
        "切换候选版本，跳转至下一处修改并展开相同行。"
      ],
      [
        "LocaleDiff",
        "文案比对",
        "编辑按钮文案与提示语，实时查看新增、删除和替换。"
      ]
    ]
  },
  "ImageCompare": {
    "intro": "在同一视口叠放两张图片。拖动分界线对比细节，两张图片始终同步缩放，也可用键盘精确调整比例。",
    "props": [
      [
        "before / after",
        "string / string",
        "原图与对照图的地址。建议使用尺寸、取景一致的图片。图片加载失败时显示对应提示。"
      ],
      [
        "beforeLabel / afterLabel",
        "string / string",
        "角标与读屏描述，默认显示调整前和调整后。"
      ],
      [
        "orientation",
        "horizontal | vertical",
        "默认左右拖动。vertical 从上往下展示第一张图片。"
      ],
      [
        "value / defaultValue / onChange",
        "number / number / (value: number) => void",
        "原图显示百分比，范围 0 至 100，默认 50。支持受控和非受控用法。重置会恢复默认比例与原始缩放。"
      ],
      [
        "aspectRatio / fit",
        "number / cover | contain",
        "容器宽高比默认 16 / 9。cover 填满并居中裁剪，contain 保留整图。可同步放大至 300%。"
      ],
      [
        "disabled / aria-label",
        "boolean / string",
        "可禁用拖动、缩放与键盘操作。方向键每次调 1%，按住 Shift 调 10%，Home 与 End 跳至两端。"
      ]
    ],
    "cases": [
      [
        "CoastCompare",
        "海岸调色",
        "拖动滑块比较同一海岸的冷暖色调，换个方向查看天空与海面。"
      ],
      [
        "PlanCompare",
        "空间改造",
        "切换平面布局方案，同步放大两张图核对家具与通道。"
      ],
      [
        "LightCompare",
        "灯光设计",
        "用预设比例查看开灯前后，切换色温比较照明效果。"
      ]
    ]
  },
  "FilePreview": {
    "intro": "在本地阅读文件，缩放正文、核对原文、翻阅 PDF 或保存原文件。选中的本地文件留在当前页面。",
    "props": [
      [
        "file",
        "File | { name: string, content: string }",
        "提供本地文件或带扩展名的文本对象。图片、PDF 和音视频使用 File。"
      ],
      [
        "height",
        "number",
        "预览视窗的像素高度，默认为 264。"
      ],
      [
        "maxBytes",
        "number",
        "最大预览字节数，默认 32 MiB。超出上限时仍可下载。"
      ],
      [
        "downloadable / zoomable",
        "boolean",
        "是否提供下载和缩放，默认开启。音视频使用独立播放控件。"
      ],
      [
        "showSource",
        "boolean",
        "显示 Markdown、CSV、TSV 和 JSON 的原文切换按钮。"
      ],
      [
        "ref",
        "Ref<HTMLDivElement>",
        "预览容器引用。"
      ]
    ],
    "cases": [
      [
        "FolioFiles",
        "印刷样册",
        "翻阅双页 PDF，放大检查海报图案，下载选中的样册。"
      ],
      [
        "SurveyFiles",
        "观测档案",
        "切换表格、配置和说明文档，核对格式化结果与原文。"
      ],
      [
        "LocalFiles",
        "本地阅览室",
        "拖入文件，在当前页面查看图片、文档或播放音视频。"
      ]
    ]
  },
  "ImagePreview": {
    "intro": "点击图片打开大图，左右键或滑动换图。双击放大后可拖动查看细节，按 R 旋转，0 复位，Esc 退出。",
    "props": [
      [
        "items",
        "readonly PreviewImage[]",
        "每项包含图片地址 src 与替代文字 alt。缩略图和打开按钮由调用方提供。"
      ],
      [
        "open / onOpenChange",
        "boolean / (open: boolean) => void",
        "由外部控制预览层开关，关闭后焦点返回触发按钮。"
      ],
      [
        "current / defaultCurrent",
        "number",
        "当前或初始图片索引，从 0 开始。"
      ],
      [
        "onChange",
        "(index: number) => void",
        "切换时返回新索引。"
      ],
      [
        "loop",
        "boolean",
        "默认首尾循环，关闭后在边界停下。"
      ],
      [
        "aria-label",
        "string",
        "预览层的无障碍名称。"
      ],
      [
        "loading / items[].previewSrc",
        "'lazy' | 'eager' / string",
        "默认延迟加载，只渲染当前图片，可用低分辨率缩略图过渡至原图。"
      ],
      [
        "fallback / onLoadError / onRetry",
        "ReactNode / (image, index) => void",
        "图片加载失败时提供占位内容和重新加载入口。可在重试时更新图片地址。"
      ]
    ],
    "cases": [
      [
        "TeamAlbum",
        "团队相册",
        "翻看花卉插画，编辑相册和协作成员"
      ],
      [
        "PhotoPreview",
        "光影画册",
        "在多幅风景之间切换、缩放和旋转"
      ],
      [
        "PosterPreview",
        "海报校对",
        "检查海报细节并标记通过"
      ],
      [
        "LocalPreview",
        "本地图片",
        "从本地选图，直接在浏览器预览"
      ],
      [
        "ProofPreview",
        "渐进预览和失败恢复",
        "按需加载插画原图，试用备用源重试。"
      ]
    ]
  },
  "Tour": {
    "intro": "按步骤高亮操作目标。用左右方向键切换步骤，按 Esc 退出。目标不在可视区域时滚动定位，退出后恢复焦点。",
    "props": [
      [
        "steps",
        "readonly TourStep[]",
        "提供 title 和可选 description、target、placement。没有目标时居中显示。"
      ],
      [
        "target",
        "RefObject<HTMLElement | null>",
        "每一步要高亮的元素引用。"
      ],
      [
        "placement",
        "'top' | 'right' | 'bottom' | 'left'",
        "每步气泡的期望方位，可用空间不足时自动调整。"
      ],
      [
        "open / defaultOpen",
        "boolean",
        "受控或初始的打开状态。"
      ],
      [
        "onOpenChange",
        "(open: boolean) => void",
        "监听引导的开合。"
      ],
      [
        "onStepChange / onFinish",
        "(index: number) => void / () => void",
        "步骤从 0 开始计数。完成最后一步后触发 onFinish。"
      ]
    ],
    "cases": [
      [
        "JazzNight",
        "爵士之夜",
        "跟随引导选场次，生成专属纪念票"
      ],
      [
        "MapTour",
        "徒步地图",
        "跟随地标认识路线和收藏操作"
      ],
      [
        "MixerTour",
        "声音工作台",
        "了解音色、音量和试听控件"
      ],
      [
        "DeskTour",
        "专注清单",
        "学习添加、完成和归档任务"
      ]
    ]
  },
  "Dialog": {
    "intro": "弹窗让用户集中处理一个决定。按 Esc 退出，关闭后焦点回到触发按钮。试试表单校验、二次确认和多层操作。",
    "props": [
      [
        "mode",
        "dialog | drawer",
        "默认 dialog。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "open / onOpenChange",
        "boolean / (open: boolean) => void",
        "由外部状态控制显示。收到关闭请求时更新 open，让组件保留到退出动画结束。"
      ],
      [
        "title / description",
        "ReactNode",
        "标题作为无障碍名称，可选描述用于说明操作后果。"
      ],
      [
        "children / footer",
        "ReactNode",
        "正文可独立滚动，确认与取消按钮放在底部。"
      ],
      [
        "closeOnBackdrop",
        "boolean",
        "默认允许点遮罩关闭。重要操作可关闭此行为，保留 Esc 和关闭按钮。"
      ],
      [
        "initialFocus",
        "RefObject<HTMLElement | null>",
        "打开时优先聚焦指定的表单项或安全操作。"
      ],
      [
        "maximizable / fullscreen / onFullscreenChange",
        "boolean / boolean / (full: boolean) => void",
        "启用全屏切换。传入 fullscreen 后由外部控制，退出后恢复原窗口。"
      ],
      [
        "draggable / resizable",
        "boolean",
        "拖动标题栏移动窗口，拖动右下角缩放。全屏时禁用。"
      ],
      [
        "beforeClose",
        "(reason) => boolean | Promise<boolean>",
        "关闭按钮、Esc 或遮罩请求关闭时校验。返回 false 或抛错会保留弹窗。外部设置 open 直接控制状态。"
      ],
      [
        "side",
        "right | left | bottom",
        "默认从右侧滑入。侧边适合详情，底部适合少量选项。"
      ],
      [
        "initialFocus / closeOnBackdrop",
        "RefObject / boolean",
        "支持指定初始焦点和控制点击遮罩是否关闭。"
      ],
      [
        "actions",
        "readonly SheetAction[]",
        "配合 side=\"bottom\" 显示动作面板。每项提供 label、onSelect、可选 disabled 和 danger。"
      ]
    ],
    "cases": [
      [
        "InviteDialog",
        "邀请成员",
        "校验邮箱并分配角色"
      ],
      [
        "ConfirmDialog",
        "移除确认",
        "确认移除连接，再撤销操作"
      ],
      [
        "HistoryDialog",
        "版本历史",
        "对比历史记录，恢复指定版本"
      ],
      [
        "ScheduleMeeting",
        "会议安排",
        "在抽屉中编辑，弹窗中确认"
      ],
      [
        "ReviewWindow",
        "可调窗口与关闭校验",
        "拖动、调整尺寸或全屏编辑。变更未保存时拦截关闭。"
      ],
      [
        "ProfileDrawer",
        "成员资料",
        "从右侧编辑并保存个人资料"
      ],
      [
        "FilterDrawer",
        "资料筛选",
        "从左侧组合条件，更新列表"
      ],
      [
        "SettingsDrawer",
        "阅读设置",
        "从底部调整字号、行距与纸色"
      ],
      [
        "ShareSheet",
        "底部动作面板",
        "切换共享范围，禁用已选项，点遮罩取消。"
      ]
    ]
  },
  "Popconfirm": {
    "intro": "紧贴触发按钮展示操作后果。打开时先聚焦取消，可以按 Esc 退出。只有明确确认才执行操作。",
    "props": [
      [
        "children",
        "ReactElement",
        "使用单个 Button 或原生 button 触发。"
      ],
      [
        "title / description",
        "ReactNode",
        "提供简短的问题和操作后果说明。"
      ],
      [
        "confirmText / cancelText",
        "string",
        "自定义确认和取消按钮文案。"
      ],
      [
        "danger",
        "boolean",
        "以危险色突出需要谨慎执行的操作。"
      ],
      [
        "onConfirm / onCancel",
        "() => void",
        "分别处理确认和取消。"
      ],
      [
        "open / defaultOpen",
        "boolean",
        "受控或初始展开状态。"
      ],
      [
        "onOpenChange",
        "(open: boolean) => void",
        "同步浮层的可见状态。"
      ],
      [
        "disabled",
        "boolean",
        "禁用触发按钮。"
      ]
    ],
    "cases": [
      [
        "RemoveConfirm",
        "移除成员",
        "确认移除协作者，支持撤销"
      ],
      [
        "ResetConfirm",
        "重置排版",
        "调整字号和行高，确认恢复默认值"
      ],
      [
        "PublishConfirm",
        "发布预告",
        "编辑预告，确认发布或撤回"
      ]
    ]
  },
  "Tooltip": {
    "intro": "把简短说明放在操作附近。悬停、键盘聚焦或触屏轻点即可查看，Esc 关闭。浮层会根据可用空间自动调整方向。",
    "props": [
      [
        "children",
        "ReactElement",
        "传入单个可聚焦元素，需把 aria-describedby 传递给实际按钮。"
      ],
      [
        "content",
        "ReactNode",
        "提供补充说明。请不要在提示中放置需要交互的链接、表单或按钮。"
      ],
      [
        "placement",
        "top | bottom | left | right",
        "默认优先显示在上方，空间不足时自动换边并校正箭头。"
      ],
      [
        "delay",
        "number",
        "悬停显示延迟，单位毫秒，默认 300。键盘聚焦会立即显示。"
      ],
      [
        "disabled",
        "boolean",
        "关闭提示，子元素仍可以正常操作。"
      ]
    ],
    "cases": [
      [
        "MetricTips",
        "图表读数",
        "悬停比较，点击锁定日期"
      ],
      [
        "ToolbarTips",
        "排版工具",
        "查看图标说明，调整排版"
      ],
      [
        "ReviewerTips",
        "评审人",
        "查看成员状态并邀请评审"
      ]
    ]
  },
  "Popover": {
    "intro": "用按钮打开浮层，显示补充信息或在原位编辑。按 Esc 收起，焦点回到触发按钮。",
    "props": [
      [
        "children",
        "ReactElement",
        "一个支持 ref 的触发按钮。"
      ],
      [
        "title / content",
        "ReactNode / ReactNode | ((close: () => void) => ReactNode)",
        "可选标题与卡片内容，可在提交后调用 close 收起。"
      ],
      [
        "trigger",
        "'click' | 'hover'",
        "默认点击触发。悬停模式也能用键盘操作。"
      ],
      [
        "open / defaultOpen",
        "boolean",
        "受控或初始展开状态。"
      ],
      [
        "onOpenChange",
        "(open: boolean) => void",
        "监听展开与关闭。"
      ],
      [
        "width",
        "number",
        "期望宽度，默认 296 像素，受可用空间限制。"
      ]
    ],
    "cases": [
      [
        "AuthorPopover",
        "作者名片",
        "悬停或点击查看作者，切换关注状态"
      ],
      [
        "TagPopover",
        "编辑标签",
        "在浮层中多选并保存标签"
      ],
      [
        "SeatPopover",
        "选座详情",
        "查看座位信息，确认选座"
      ]
    ]
  },
  "Alert": {
    "intro": "在相关内容旁展示一条可处理的提示。普通提醒使用 status，紧急错误使用 alert，关闭时平滑收起。",
    "props": [
      [
        "title / children",
        "ReactNode",
        "标题和说明正文。"
      ],
      [
        "tone",
        "'info' | 'success' | 'warning' | 'danger'",
        "默认 info，搭配状态图标和语义颜色。"
      ],
      [
        "icon / action",
        "ReactNode",
        "自定义图标或操作区，icon 传 null 隐藏图标。"
      ],
      [
        "closable",
        "boolean",
        "是否显示关闭按钮，默认关闭。"
      ],
      [
        "open / defaultOpen",
        "boolean",
        "受控或初始显示状态，默认显示。"
      ],
      [
        "onOpenChange",
        "(open: boolean) => void",
        "点击关闭按钮时返回 false。"
      ]
    ],
    "cases": [
      [
        "StorageAlert",
        "空间预警",
        "模拟清理空间，观察提示等级变化"
      ],
      [
        "TransitAlert",
        "出行提醒",
        "关闭或恢复提醒，切换通行路线"
      ],
      [
        "ConflictAlert",
        "版本冲突",
        "比较两个版本，选择保留的内容"
      ]
    ]
  },
  "Toast": {
    "intro": "即时反馈操作结果，支持撤销、重试和多条消息。悬停、聚焦或切到后台会暂停倒计时，返回后从剩余时间继续。",
    "props": [
      [
        "open / onOpenChange",
        "boolean / (open: boolean) => void",
        "用状态控制显示。关闭时将 open 更新为 false，保留组件直到退出动效结束。"
      ],
      [
        "children / tone",
        "ReactNode / info | success | warning | danger",
        "消息内容和类型。错误使用 alert，其余使用 status。"
      ],
      [
        "duration",
        "number",
        "默认 4000 毫秒，0 表示常驻。重要操作也要在原界面保留入口。"
      ],
      [
        "placement",
        "top | bottom",
        "默认在顶部居中。同一侧的消息按出现顺序排列。"
      ],
      [
        "action",
        "{ label: string, onClick: () => void }",
        "可选操作按钮，例如撤销或重试。触发后会请求关闭提示。"
      ]
    ],
    "cases": [
      [
        "UndoToast",
        "移除撤销",
        "移出阅读清单，再撤销操作"
      ],
      [
        "ConnectionToast",
        "离线重试",
        "断开连接，点击消息重试"
      ],
      [
        "BatchToast",
        "批量检查",
        "同时显示多条检查结果"
      ]
    ]
  },
  "Notification": {
    "intro": "在屏幕边角显示带标题、内容和操作的通知。多条提醒会自动排列，悬停、聚焦或切换到后台时暂停倒计时。",
    "props": [
      [
        "open / onOpenChange",
        "boolean / (open: boolean) => void",
        "控制通知可见性，关闭时接收 false。"
      ],
      [
        "title / children",
        "ReactNode",
        "通知标题与详细内容。"
      ],
      [
        "tone",
        "'info' | 'success' | 'warning' | 'danger'",
        "默认为 info，危险通知使用 alert 播报。"
      ],
      [
        "placement",
        "'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'",
        "默认出现在右上角。"
      ],
      [
        "duration",
        "number",
        "自动关闭时间，单位为毫秒。默认 5000，设置为 0 时常驻。"
      ],
      [
        "action",
        "{ label: string, onClick: () => void }",
        "点击操作按钮时关闭通知并触发回调。"
      ],
      [
        "icon",
        "ReactNode",
        "替换默认状态图标。"
      ]
    ],
    "cases": [
      [
        "InviteNotice",
        "协作邀请",
        "在常驻通知中接受邀请"
      ],
      [
        "SyncNotice",
        "同步重试",
        "模拟同步失败，从错误通知中重试"
      ],
      [
        "QueueNotice",
        "提醒中心",
        "堆叠多条消息，逐条标为已读"
      ]
    ]
  },
  "Progress": {
    "intro": "用直线或圆环表示已完成的比例。任务总量未知时省略 value，等数据就绪后再切换到确定进度。",
    "props": [
      [
        "mode",
        "line | circle | dashboard | stacked",
        "默认 line。切换模式时请使用对应的值类型与事件。"
      ],
      [
        "value",
        "number",
        "实际完成量，限制在 0 和 max 之间。省略时显示等待动画。"
      ],
      [
        "max",
        "number",
        "总量默认为 100，可使用分钟数或文件数等单位。"
      ],
      [
        "tone",
        "'primary' | 'success' | 'warning' | 'danger'",
        "指定进度颜色，可与状态说明搭配。"
      ],
      [
        "showLabel",
        "boolean",
        "显示或隐藏百分比。"
      ],
      [
        "aria-label",
        "string",
        "为进度指明具体任务名称。"
      ],
      [
        "segments",
        "readonly ProgressSegment[]",
        "每项使用唯一非空 key、label、非负 value 和可选 color。无效值和负数按零处理。"
      ],
      [
        "selectedKey / onSegmentSelect",
        "string / (key: string) => void",
        "选中某段，传空字符串清空。支持键盘激活图例。"
      ]
    ],
    "cases": [
      [
        "PhotoProgress",
        "批量压缩",
        "暂停、继续或重置模拟任务"
      ],
      [
        "CapacityProgress",
        "席位用量",
        "分配席位，查看接近上限的提醒"
      ],
      [
        "ReadingGoal",
        "阅读目标",
        "记录阅读时长，达标后可撤销"
      ],
      [
        "PackingCircleProgress",
        "行李清单",
        "勾选物品，用圆环核对打包进度。"
      ],
      [
        "PracticeCircleProgress",
        "练琴打卡",
        "标记练习日，比较练习天数与本周目标。"
      ],
      [
        "TrailDashboardProgress",
        "山径里程",
        "按途经站点更新仪表盘，查看剩余路程。"
      ],
      [
        "BatteryDashboardProgress",
        "电量监测",
        "模拟充放电，断开连接查看未知进度。"
      ],
      [
        "SeatAllocation",
        "会议室配额",
        "切换楼层，选择部门查看预约明细并调整配额。"
      ],
      [
        "StorageBreakdown",
        "空间占用",
        "查看文件类型，清理缓存或撤销，观察剩余空间。"
      ],
      [
        "SprintSplit",
        "迭代分工",
        "选择一组任务，推进到下一阶段，核对任务数。"
      ]
    ]
  },
  "Skeleton": {
    "intro": "为即将出现的内容预留空间。按真实布局组合头像、文本和图表占位，查看逐条加载、关闭扫光和失败重试的效果。",
    "props": [
      [
        "loading",
        "boolean",
        "默认显示占位，设为 false 后显示子内容。"
      ],
      [
        "variant",
        "'text' | 'circle' | 'rect'",
        "文本、圆形或矩形占位。"
      ],
      [
        "lines",
        "number",
        "文本行数，默认为 3。"
      ],
      [
        "width / height",
        "number | string",
        "设置占位尺寸。圆形使用宽度作为直径，文本高度作用于每行。"
      ],
      [
        "animated",
        "boolean",
        "默认启用扫光，遵循系统的减少动态效果偏好。"
      ],
      [
        "aria-label",
        "string",
        "为一组占位提供一处加载提示，其余可保持装饰性。"
      ]
    ],
    "cases": [
      [
        "ProfileSkeleton",
        "成员资料",
        "切换资料与占位，比较扫光效果"
      ],
      [
        "FeedSkeleton",
        "推荐阅读",
        "逐条加载，暂停后继续"
      ],
      [
        "ChartSkeleton",
        "创作统计",
        "模拟请求失败，重试后显示图表"
      ]
    ]
  },
  "Spinner": {
    "intro": "在任务进行时展示加载状态，可延迟出现以避免短请求造成闪烁。开启减弱动效后保留静态指示。",
    "props": [
      [
        "active",
        "boolean",
        "控制加载状态，默认显示。"
      ],
      [
        "delay",
        "number",
        "延迟显示的毫秒数，默认 0。"
      ],
      [
        "variant",
        "'ring' | 'dots' | 'bars'",
        "圆环、圆点或音波，默认圆环。"
      ],
      [
        "size",
        "number",
        "尺寸为 12 至 128 像素，默认 22。"
      ],
      [
        "tone",
        "'primary' | 'inherit'",
        "使用主题主色或继承当前文字颜色。"
      ],
      [
        "label / aria-label",
        "string",
        "可见说明或读屏名称。"
      ]
    ],
    "cases": [
      [
        "CoverSpinner",
        "封面工坊",
        "切换加载样式，绘制或取消封面"
      ],
      [
        "AudioSpinner",
        "录音转写",
        "暂停和继续模拟转写，逐句查看内容"
      ],
      [
        "SyncSpinner",
        "云笔记同步",
        "切换响应速度，观察延迟出现的指示器"
      ]
    ]
  },
  "Empty": {
    "intro": "说明为什么没有内容，并提供恢复路径。可引导用户创建首个项目、取消筛选，或撤销刚才的操作。",
    "props": [
      [
        "variant",
        "'default' | 'search' | 'inbox'",
        "选择文件夹、搜索或收件箱插画。"
      ],
      [
        "title / description",
        "ReactNode",
        "简述当前状态，补充原因或下一步建议。"
      ],
      [
        "action",
        "ReactNode",
        "放置创建、清空筛选或重试等操作。"
      ],
      [
        "icon",
        "ReactNode",
        "自定义图形，传入 null 隐藏插画。"
      ]
    ],
    "cases": [
      [
        "ProjectEmpty",
        "创建项目",
        "新建第一个项目，支持撤销创建"
      ],
      [
        "SearchEmpty",
        "无匹配项",
        "清空搜索，重新查找并收藏资源"
      ],
      [
        "InboxEmpty",
        "消息清空",
        "模拟收信，标为已读或撤销"
      ]
    ]
  },
  "Result": {
    "intro": "说明操作结果并给出下一步。试试星野观测营，选择一场观测，借用器材，给同行人留言，生成可下载的行程。",
    "props": [
      [
        "status",
        "'success' | 'info' | 'warning' | 'error' | '403' | '404' | '500'",
        "选择图标和默认标题，默认为成功。"
      ],
      [
        "title / description",
        "ReactNode",
        "自定义标题和结果说明。"
      ],
      [
        "icon",
        "ReactNode",
        "替换默认图形，传 null 可隐藏。"
      ],
      [
        "children",
        "ReactNode",
        "在操作按钮上方展示回执、详情或进度。"
      ],
      [
        "action",
        "ReactNode",
        "提供返回、重试、下载等操作。"
      ]
    ],
    "cases": [
      [
        "StarCamp",
        "星野观测营",
        "选择观测场次和装备，生成观星卡"
      ],
      [
        "PublishResult",
        "投稿回执",
        "核对回执，修改作品并重新提交"
      ],
      [
        "RetryResult",
        "备份重试",
        "查看中断详情并恢复备份"
      ],
      [
        "AccessResult",
        "权限申请",
        "选择需要的权限，模拟申请和撤回"
      ]
    ]
  }
}
export const controlDocs = records as Record<ControlId, Documentation>
const variants: Record<string, Record<string, Documentation>> = {
  "Button": {
    "button": {
      "intro": "按钮触发明确的动作。试试处理异步发布、确认归档，或在同一组工具中切换多种格式。",
      "props": [
        [
          "mode",
          "button | group | split",
          "默认 button。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "icon / loading",
          "ReactNode / boolean",
          "图标与处理中状态。加载期间防止重复提交。"
        ],
        [
          "variant",
          "primary | secondary | danger",
          "默认 primary。次要操作用 secondary，危险操作用 danger。"
        ],
        [
          "type",
          "button | submit | reset",
          "默认 button。提交表单时显式指定 submit。"
        ],
        [
          "disabled / aria-busy",
          "boolean",
          "异步操作中禁用重复提交，并向辅助技术说明忙碌状态。"
        ],
        [
          "aria-pressed",
          "boolean",
          "切换型按钮用它表示已启用的格式，保留稳定的按钮名称。"
        ]
      ],
      "cases": [
        [
          "PublishReport",
          "异步发布",
          "发布周报，等待完成后撤回"
        ],
        [
          "ArchiveFile",
          "二次确认",
          "归档文件，取消或撤销操作"
        ],
        [
          "EditorActions",
          "格式工具",
          "组合文字样式，再清除格式"
        ]
      ]
    },
    "group": {
      "intro": "把一组相关按钮连在一起。保留每个按钮的点击和按下状态，按方向键移动焦点，Home 与 End 跳到首尾。",
      "props": [
        [
          "mode",
          "button | group | split",
          "默认 button。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "children",
          "ReactNode",
          "直接放置 Button。用 aria-pressed 表示切换型按钮的选择状态。"
        ],
        [
          "direction",
          "horizontal | vertical",
          "默认横排，竖排使用上下键，横排使用左右键。"
        ],
        [
          "block",
          "boolean",
          "默认 false。开启后占满可用宽度，横排按钮等分。"
        ],
        [
          "disabled",
          "boolean",
          "通过原生 fieldset 禁用整组按钮，也可单独禁用一项。"
        ],
        [
          "aria-label / aria-labelledby",
          "string",
          "为整组操作提供名称。图标按钮也需要单独命名。"
        ],
        [
          "ref",
          "Ref<HTMLFieldSetElement>",
          "指向外层 fieldset。"
        ]
      ],
      "cases": [
        [
          "MapGroup",
          "港湾地图",
          "切换地点，使用竖排按钮放大、缩小和还原地图。"
        ],
        [
          "TypeGroup",
          "题签排印",
          "编辑题签文字，叠加粗体、斜体与下划线。"
        ],
        [
          "MixerGroup",
          "声景控制台",
          "切换曲目并控制波形动画，模拟播放与暂停。"
        ]
      ]
    },
    "split": {
      "intro": "主按钮执行常用操作，右侧菜单提供其他选项。加载时两侧操作同时禁用。",
      "props": [
        [
          "mode",
          "button | group | split",
          "默认 button。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "icon / loading",
          "ReactNode / boolean",
          "图标与处理中状态。加载期间防止重复提交。"
        ],
        [
          "items",
          "DropdownItem[]",
          "展开菜单中的可用操作。"
        ],
        [
          "onClick / onSelect",
          "MouseEventHandler / (value: string) => void",
          "主按钮和菜单选项分别触发。"
        ],
        [
          "open / defaultOpen / onOpenChange",
          "boolean / boolean / (open: boolean) => void",
          "控制菜单展开。"
        ],
        [
          "variant",
          "primary | secondary | danger",
          "默认 primary。次要操作用 secondary，危险操作用 danger。"
        ],
        [
          "type",
          "button | submit | reset",
          "默认 button。提交表单时显式指定 submit。"
        ],
        [
          "disabled / aria-busy",
          "boolean",
          "异步操作中禁用重复提交，并向辅助技术说明忙碌状态。"
        ],
        [
          "aria-pressed",
          "boolean",
          "切换型按钮用它表示已启用的格式，保留稳定的按钮名称。"
        ]
      ],
      "cases": [
        [
          "SplitAction",
          "分裂按钮",
          "直接发送校样，或从箭头菜单切换收件范围。发送时禁用两侧操作。"
        ]
      ]
    }
  },
  "Badge": {
    "status": {
      "intro": "用简短文字和颜色传达进度、数量或异常。试试从失败恢复、处理未读消息，或按状态筛选任务。",
      "props": [
        [
          "mode",
          "status | count",
          "默认 status。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "tone",
          "neutral | primary | success | warning | danger | info",
          "默认 neutral。用文字说明状态，颜色作为补充。"
        ],
        [
          "children",
          "ReactNode",
          "可以组合短文本、数字和图标。需要点击时，把标签放进按钮。"
        ],
        [
          "role",
          "status",
          "需要播报动态结果时，给持续挂载的状态容器加上 status。"
        ]
      ],
      "cases": [
        [
          "DeploymentStatus",
          "构建状态",
          "重试失败的构建，跟踪进度"
        ],
        [
          "InboxCounts",
          "未读计数",
          "逐条或全部标为已读"
        ],
        [
          "TaskFilters",
          "任务筛选",
          "切换状态，查看数量与空态"
        ]
      ]
    },
    "count": {
      "intro": "在图标、头像旁显示数量或小圆点。超过上限时缩写数字，读屏仍能读到实际数量。不传子元素时可单独摆放。",
      "props": [
        [
          "mode",
          "status | count",
          "默认 status。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "count",
          "number",
          "要显示的数量，默认 0。"
        ],
        [
          "max",
          "number",
          "默认上限 99，超出显示 99+。"
        ],
        [
          "showZero",
          "boolean",
          "默认隐藏零值。"
        ],
        [
          "dot",
          "boolean",
          "以圆点代替数量。"
        ],
        [
          "tone",
          "'danger' | 'primary' | 'success' | 'warning' | 'neutral'",
          "徽标配色，默认 danger。"
        ],
        [
          "aria-label",
          "string",
          "为徽标提供描述，例如未读消息数。"
        ]
      ],
      "cases": [
        [
          "MessageBadge",
          "未读会话",
          "逐条或批量标记会话已读"
        ],
        [
          "LimitBadge",
          "待审队列",
          "模拟任务增减，切换显示上限"
        ],
        [
          "DotBadge",
          "更新速览",
          "查看新内容，逐项消除提示点"
        ]
      ]
    }
  },
  "Tag": {
    "single": {
      "intro": "用标签标记内容、切换选中状态或移除已选项。标签组支持单选、多选和折叠，收起后仍会提示隐藏的已选数量。",
      "props": [
        [
          "mode",
          "single | group",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "tone / icon",
          "neutral | primary | success | warning | danger | info / ReactNode",
          "设置色调和单标签前置图标，默认 primary。"
        ],
        [
          "checkable / checked / defaultChecked",
          "boolean",
          "单标签可选、受控选中值和非受控初值。传 checked 或 defaultChecked 时默认可选。"
        ],
        [
          "onChange",
          "(checked: boolean) => void | (values: string[]) => void",
          "单标签返回是否选中。标签组返回已选值数组，单选模式再次点击可取消。"
        ],
        [
          "closable / onClose",
          "boolean / () => void | (value: string) => void",
          "显示移除按钮。传 onClose 时由外部删除标签或更新 options。省略时由组件隐藏。可选标签聚焦后支持 Delete 和退格键移除。"
        ],
        [
          "options",
          "readonly (string | TagOption)[]",
          "组内标签含唯一 value，可设 label、icon、tone、disabled、closable。方向键、Home 和 End 可移动焦点。"
        ],
        [
          "selection / maxVisible",
          "multiple | single | none / number",
          "组内默认多选，none 关闭选择。超过 maxVisible 时折叠，可随时展开。"
        ],
        [
          "value / defaultValue",
          "readonly string[]",
          "标签组的受控选中值或初始值，折叠不改变选择。"
        ],
        [
          "disabled / name / form",
          "boolean / string / string",
          "禁用操作。标签组可用 name 和 form 提交已选项，每个启用的选项提交一次。"
        ]
      ],
      "cases": [
        [
          "PackingTags",
          "可关闭的行李标签",
          "逐件核对出行物品，移除已装箱的物品，支持撤销。"
        ],
        [
          "PriorityTags",
          "可选的优先标记",
          "用带图标和不同色调的单标签标记稿件，查看优先处理队列。"
        ]
      ]
    },
    "group": {
      "intro": "按选项数组显示标签组。支持单选、多选、关闭和展开更多，可将当前选择用于业务筛选。",
      "props": [
        [
          "mode",
          "single | group",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "tone / icon",
          "neutral | primary | success | warning | danger | info / ReactNode",
          "设置色调和单标签前置图标，默认 primary。"
        ],
        [
          "checkable / checked / defaultChecked",
          "boolean",
          "单标签可选、受控选中值和非受控初值。传 checked 或 defaultChecked 时默认可选。"
        ],
        [
          "onChange",
          "(checked: boolean) => void | (values: string[]) => void",
          "单标签返回是否选中。标签组返回已选值数组，单选模式再次点击可取消。"
        ],
        [
          "closable / onClose",
          "boolean / () => void | (value: string) => void",
          "显示移除按钮。传 onClose 时由外部删除标签或更新 options。省略时由组件隐藏。可选标签聚焦后支持 Delete 和退格键移除。"
        ],
        [
          "options",
          "readonly (string | TagOption)[]",
          "组内标签含唯一 value，可设 label、icon、tone、disabled、closable。方向键、Home 和 End 可移动焦点。"
        ],
        [
          "selection / maxVisible",
          "multiple | single | none / number",
          "组内默认多选，none 关闭选择。超过 maxVisible 时折叠，可随时展开。"
        ],
        [
          "value / defaultValue",
          "readonly string[]",
          "标签组的受控选中值或初始值，折叠不改变选择。"
        ],
        [
          "disabled / name / form",
          "boolean / string / string",
          "禁用操作。标签组可用 name 和 form 提交已选项，每个启用的选项提交一次。"
        ]
      ],
      "cases": [
        [
          "TopicTags",
          "多选专题筛选",
          "点选多个主题筛选阅读清单，用方向键切换标签焦点。"
        ],
        [
          "SkillTags",
          "折叠标签组",
          "在技能库中选择培训方向，展开更多技能，切换单选和多选。"
        ]
      ]
    }
  },
  "Avatar": {
    "single": {
      "intro": "用照片、插画或姓名缩写标识成员。图片加载失败时保留备用内容，成员较多时可用头像组折叠和展开。",
      "props": [
        [
          "mode",
          "single | group",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "src / name",
          "string",
          "头像地址与显示名称。缺图时依次使用自定义内容、姓名缩写或默认图标。"
        ],
        [
          "size",
          "number",
          "直径或边长，默认 40，支持 16 至 256 像素。"
        ],
        [
          "shape",
          "'circle' | 'square'",
          "默认圆形，也可显示圆角方形。"
        ],
        [
          "tone",
          "'primary' | 'success' | 'warning' | 'neutral' | 'info'",
          "备用头像的配色。"
        ],
        [
          "status",
          "'online' | 'away' | 'busy' | 'offline'",
          "右下角显示状态点，无障碍名称同步说明状态。"
        ]
      ],
      "cases": [
        [
          "ProfileAvatar",
          "个人名片",
          "更换插画、形状或姓名缩写"
        ],
        [
          "StatusAvatar",
          "语音状态",
          "切换在线状态，测试邀请反馈"
        ]
      ]
    },
    "group": {
      "intro": "并排展示多位成员。设置最大显示数量，展开查看其余成员。",
      "props": [
        [
          "mode",
          "single | group",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items",
          "readonly AvatarProps[]",
          "组内成员。可指定稳定的 key 和 buttonProps，让成员支持点击与键盘操作。"
        ],
        [
          "maxCount / size",
          "number",
          "默认显示 3 位成员，组内尺寸默认 36 像素。"
        ]
      ],
      "cases": [
        [
          "GroupAvatar",
          "项目成员",
          "展开头像组并添加协作者"
        ],
        [
          "ReviewGroupAvatar",
          "设计评审",
          "切换评审名单，展开头像组查看其余成员。"
        ]
      ]
    }
  },
  "Typography": {
    "text": {
      "intro": "统一标题、段落和辅助文字的字号与行高。可按行数截断长文、展开全文，或一键复制未截断的文本。",
      "props": [
        [
          "mode",
          "text | highlight",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "variant",
          "'title' | 'subtitle' | 'body' | 'caption'",
          "默认 body，依次对应二级标题、三级标题、段落与行内文字。"
        ],
        [
          "as",
          "span / div / p / blockquote / h1–h6",
          "按文档层级选择语义标签，不改变字级。"
        ],
        [
          "tone",
          "'default' | 'muted' | 'primary' | 'success' | 'warning' | 'danger'",
          "设置文字语义颜色。"
        ],
        [
          "strong / mark",
          "boolean",
          "加粗或增加荧光标记。"
        ],
        [
          "lines / expandable",
          "number / boolean",
          "限制显示行数，允许展开时仅在溢出后出现按钮。"
        ],
        [
          "copyable",
          "boolean",
          "复制文字。剪贴板不可用时选中内容供手动复制。"
        ]
      ],
      "cases": [
        [
          "ReaderType",
          "山间随笔",
          "切换字号，展开文章并添加书签"
        ],
        [
          "QuoteType",
          "摘句卡片",
          "标记金句，复制出处或换一句"
        ],
        [
          "ProofType",
          "文稿校对",
          "逐条采纳修改建议，撤销上一次操作"
        ]
      ]
    },
    "highlight": {
      "intro": "在纯文本里逐字查找关键词。按 Enter 跳到下一处，Shift + Enter 回到上一处，Esc 清空。可由外部搜索框控制。",
      "props": [
        [
          "mode",
          "text | highlight",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "text",
          "string",
          "原文。保留换行，以纯文本渲染。"
        ],
        [
          "query / defaultQuery",
          "string",
          "受控关键词或初始关键词。忽略首尾空格，空值关闭标记。"
        ],
        [
          "onQueryChange",
          "(query: string) => void",
          "搜索词变化时回调。"
        ],
        [
          "onMatchSelect",
          "(index: number, start: number, end: number) => void",
          "定位匹配项时返回从 0 开始的序号和原文位置，end 为开区间。"
        ],
        [
          "caseSensitive / hideSearch",
          "boolean",
          "区分大小写，或隐藏内置搜索栏以配合外部搜索。"
        ],
        [
          "placeholder / aria-label",
          "string",
          "输入提示与无障碍名称。"
        ]
      ],
      "cases": [
        [
          "FeedbackHighlights",
          "回访原文",
          "输入关键词或选择常用词，在反馈中循环查看命中位置。"
        ],
        [
          "ManualHighlights",
          "操作手册",
          "区分大小写，按原样查找含括号、加号的代码片段。"
        ],
        [
          "InterviewHighlights",
          "访谈摘录",
          "用统一的搜索框过滤多条访谈，并在每一条中高亮关键词。"
        ]
      ]
    }
  },
  "NumberKeyboard": {
    "integer": {
      "intro": "用触屏按键或实体键盘录入整数。长按退格连续删除，确认时检查有效范围。",
      "props": [
        [
          "mode",
          "integer | decimal | amount",
          "默认 integer。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "传字符串保留编辑中的小数点、负号与末尾零。支持受控值或非受控初值。"
        ],
        [
          "onChange / onConfirm",
          "(value: string) => void",
          "编辑时返回草稿，确认通过后返回规范字符串。输入框中按 Enter 确认，Esc 清空。"
        ],
        [
          "allowNegative / precision",
          "boolean / number",
          "按需开启正负切换。整数不允许小数，小数默认最多 4 位，金额默认 2 位并在确认时补零，精度最多 10 位。"
        ],
        [
          "min / max / maxLength",
          "number",
          "限制最小值、最大值和整数位数。默认最多 12 位整数，超范围不触发确认。"
        ],
        [
          "label / unit / confirmLabel",
          "string",
          "输入标签、单位与确认按钮文案。金额模式未指定单位时显示人民币符号。"
        ],
        [
          "disabled / required",
          "boolean",
          "禁用整个键盘或要求所在表单必填。"
        ],
        [
          "id / name / form / className",
          "string",
          "关联标签、原生表单及字段名称，设置键盘容器样式。"
        ]
      ],
      "cases": [
        [
          "InventoryKeyboard",
          "库存盘点",
          "输入实盘数量，计算并确认库存差额。"
        ]
      ]
    },
    "decimal": {
      "intro": "输入带小数点的数值，设置精度并限制可用范围。",
      "props": [
        [
          "mode",
          "integer | decimal | amount",
          "默认 integer。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "传字符串保留编辑中的小数点、负号与末尾零。支持受控值或非受控初值。"
        ],
        [
          "onChange / onConfirm",
          "(value: string) => void",
          "编辑时返回草稿，确认通过后返回规范字符串。输入框中按 Enter 确认，Esc 清空。"
        ],
        [
          "allowNegative / precision",
          "boolean / number",
          "按需开启正负切换。整数不允许小数，小数默认最多 4 位，金额默认 2 位并在确认时补零，精度最多 10 位。"
        ],
        [
          "min / max / maxLength",
          "number",
          "限制最小值、最大值和整数位数。默认最多 12 位整数，超范围不触发确认。"
        ],
        [
          "label / unit / confirmLabel",
          "string",
          "输入标签、单位与确认按钮文案。金额模式未指定单位时显示人民币符号。"
        ],
        [
          "disabled / required",
          "boolean",
          "禁用整个键盘或要求所在表单必填。"
        ],
        [
          "id / name / form / className",
          "string",
          "关联标签、原生表单及字段名称，设置键盘容器样式。"
        ]
      ],
      "cases": [
        [
          "WeightKeyboard",
          "净重称量",
          "按三位小数调整重量，实时预览校准结果。"
        ]
      ]
    },
    "amount": {
      "intro": "按金额录入，小数位和数值范围可配置，确认后再提交。",
      "props": [
        [
          "mode",
          "integer | decimal | amount",
          "默认 integer。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "传字符串保留编辑中的小数点、负号与末尾零。支持受控值或非受控初值。"
        ],
        [
          "onChange / onConfirm",
          "(value: string) => void",
          "编辑时返回草稿，确认通过后返回规范字符串。输入框中按 Enter 确认，Esc 清空。"
        ],
        [
          "allowNegative / precision",
          "boolean / number",
          "按需开启正负切换。整数不允许小数，小数默认最多 4 位，金额默认 2 位并在确认时补零，精度最多 10 位。"
        ],
        [
          "min / max / maxLength",
          "number",
          "限制最小值、最大值和整数位数。默认最多 12 位整数，超范围不触发确认。"
        ],
        [
          "label / unit / confirmLabel",
          "string",
          "输入标签、单位与确认按钮文案。金额模式未指定单位时显示人民币符号。"
        ],
        [
          "disabled / required",
          "boolean",
          "禁用整个键盘或要求所在表单必填。"
        ],
        [
          "id / name / form / className",
          "string",
          "关联标签、原生表单及字段名称，设置键盘容器样式。"
        ]
      ],
      "cases": [
        [
          "CheckoutKeyboard",
          "收款找零",
          "快捷填入常用金额，核对实收和找零。"
        ]
      ]
    }
  },
  "Input": {
    "text": {
      "intro": "输入框可以驱动搜索、校验和即时反馈。体验输入、清空、纠错和提交时的不同状态。",
      "props": [
        [
          "mode",
          "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string | number",
          "value 配合 onChange 持续更新，defaultValue 只指定初始值。"
        ],
        [
          "type",
          "text | search | password 等",
          "透传原生输入类型。根据内容选择合适的键盘和自动填充方式。"
        ],
        [
          "required / maxLength",
          "boolean / number",
          "限制必填和长度，提交前另外检查纯空白输入。"
        ],
        [
          "aria-invalid / aria-describedby",
          "boolean / string",
          "校验失败时标记输入框，并关联提示文字的 id。"
        ]
      ],
      "cases": [
        [
          "MemberSearch",
          "成员搜索",
          "按姓名或职位查找并选择"
        ],
        [
          "WorkspaceName",
          "表单校验",
          "清空名称，失焦后尝试修正"
        ],
        [
          "PasswordField",
          "密码强度",
          "查看规则，切换密码显隐"
        ]
      ]
    },
    "password": {
      "intro": "默认隐藏输入内容。通过眼睛图标切换可见性，开启大写锁定时显示提示。示例仅在本地运行，请使用练习口令。",
      "props": [
        [
          "mode",
          "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "受控值或初始口令。"
        ],
        [
          "onChange",
          "ChangeEventHandler<HTMLInputElement>",
          "通过事件的 currentTarget.value 读取内容。"
        ],
        [
          "visible / defaultVisible",
          "boolean",
          "控制是否明文显示，默认隐藏。"
        ],
        [
          "onVisibleChange",
          "(visible: boolean) => void",
          "用户切换可见性时触发。"
        ],
        [
          "revealable / capsLockHint",
          "boolean",
          "显示查看按钮和大写锁定提示，默认均开启。"
        ],
        [
          "autoComplete",
          "string",
          "按用途指定 current-password 或 new-password。"
        ]
      ],
      "cases": [
        [
          "VaultPassword",
          "手记解锁",
          "短暂查看练习口令，再解锁手记"
        ],
        [
          "CreatePassword",
          "口令检查",
          "边输入边核对规则，完成练习"
        ],
        [
          "ConfirmPassword",
          "二次确认",
          "检查两次输入是否相同"
        ]
      ]
    },
    "search": {
      "intro": "输入关键词，按回车或点击搜索按钮提交。按 Esc 或点击清空按钮重新输入。",
      "props": [
        [
          "mode",
          "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "当前值或初始文本。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "输入时返回新文本。"
        ],
        [
          "onSearch",
          "(value: string) => void",
          "回车或按钮触发，返回原始文本。未提供时可提交外层表单。"
        ],
        [
          "clearable / onClear",
          "boolean / () => void",
          "默认支持清空，可监听清空操作。"
        ],
        [
          "loading",
          "boolean",
          "显示查询中状态。"
        ],
        [
          "disabled / readOnly",
          "boolean",
          "禁用或设为只读。"
        ]
      ],
      "cases": [
        [
          "LibrarySearch",
          "书架检索",
          "查找书名并收藏喜欢的书"
        ],
        [
          "PlaceSearch",
          "地点查询",
          "搜索附近地点并选定目的地"
        ],
        [
          "HistorySearch",
          "搜索历史",
          "复用上次的关键词或删除记录"
        ]
      ]
    },
    "textarea": {
      "intro": "输入多行文字，可按内容增长到指定行数。字数统计与浏览器的 maxLength 使用同一计数规则。",
      "props": [
        [
          "mode",
          "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "当前值或初始文本。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "输入时返回新文本。"
        ],
        [
          "rows",
          "number",
          "初始行数，默认 3 行。"
        ],
        [
          "autoSize / maxRows",
          "boolean / number",
          "开启自适应后，超过上限时在框内滚动。默认上限 8 行。"
        ],
        [
          "showCount / maxLength",
          "boolean / number",
          "显示计数或限制长度，按 UTF-16 码元计数。"
        ],
        [
          "disabled / readOnly",
          "boolean",
          "禁用或保留只读文本。"
        ]
      ],
      "cases": [
        [
          "DraftTextarea",
          "随笔草稿",
          "续写一段文字，保存并恢复快照"
        ],
        [
          "AgendaTextarea",
          "议程整理",
          "逐行录入议题，生成会议清单"
        ],
        [
          "FeedbackTextarea",
          "意见反馈",
          "检查反馈长度，模拟提交并返回编辑"
        ]
      ]
    },
    "pin": {
      "intro": "分格显示一串数字，用一个输入框完成键盘移动、选择和粘贴。支持全角数字，保留开头的零。",
      "props": [
        [
          "mode",
          "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "当前值或初始文本。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "输入时返回新文本。"
        ],
        [
          "length",
          "number",
          "格数为 1 至 8，默认 6。"
        ],
        [
          "mask",
          "boolean",
          "开启后隐藏数字。"
        ],
        [
          "onComplete",
          "(digits: string) => void",
          "输入达到指定长度时返回完整数字串。"
        ],
        [
          "autoComplete",
          "string",
          "默认 one-time-code，支持系统填充。"
        ]
      ],
      "cases": [
        [
          "TicketPin",
          "取票凭证",
          "填写六位取票码，领取纪念票根"
        ],
        [
          "PairPin",
          "设备配对",
          "切换设备，输满四位自动配对"
        ],
        [
          "LockerPin",
          "储物柜",
          "遮罩输入，错误时重新填写"
        ]
      ]
    },
    "mask": {
      "intro": "按指定格式分组显示输入内容。输入或粘贴数字，提交时自动去除分隔符。",
      "props": [
        [
          "mode",
          "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "mask",
          "string",
          "使用 # 表示数字位，例如 ### #### ####。"
        ],
        [
          "value / defaultValue",
          "string",
          "传入原始数字串。"
        ],
        [
          "onChange",
          "(digits: string) => void",
          "回调只包含数字，不含分隔符。"
        ]
      ],
      "cases": [
        [
          "MaskedPhone",
          "掩码输入",
          "输入或粘贴手机号，自动按 3、4、4 位分组。提交时仅保留数字。"
        ]
      ]
    },
    "group": {
      "intro": "将输入框、选择器、按钮及前后缀组合为一个字段。用 aria-label 分别说明组和每个控件的用途。",
      "props": [
        [
          "mode",
          "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "children",
          "ReactNode",
          "依次放入 Input、Select 和 Button，每个控件保留各自的事件与表单字段。"
        ],
        [
          "before / after",
          "ReactNode",
          "输入组前后的文字、图标或单位。"
        ],
        [
          "direction",
          "horizontal | vertical",
          "默认横向拼接，窄空间可改为纵向。"
        ],
        [
          "disabled",
          "boolean",
          "通过 fieldset 禁用整组表单控件。"
        ],
        [
          "ref",
          "Ref<HTMLFieldSetElement>",
          "指向原生字段集，支持其余 fieldset 属性。"
        ]
      ],
      "cases": [
        [
          "DistanceGroup",
          "里程换算",
          "更换距离单位，输入里程查看换算结果。"
        ],
        [
          "HandleGroup",
          "个人主页",
          "编辑公开短名，检查可用格式并预览主页地址。"
        ],
        [
          "PackingGroup",
          "打包清单",
          "用回车或添加按钮记下物品，勾选已装好的行李。"
        ]
      ]
    },
    "tags": {
      "intro": "输入后按回车或逗号添加，支持粘贴多项并去重。空输入时按退格键删除最后一项，按左键可进入已有标签。",
      "props": [
        [
          "mode",
          "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "readonly string[]",
          "受控或初始标签。去掉首尾空白并按首次出现的顺序去重。"
        ],
        [
          "onChange",
          "(values: string[]) => void",
          "添加、删除或清空时返回完整数组。"
        ],
        [
          "maxCount / maxLength",
          "number",
          "最多标签数和单个标签的最大字符数，超限时保留待修正文本。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "默认允许一键清空，可禁用整个输入区。"
        ],
        [
          "placeholder",
          "string",
          "输入区为空时的提示。"
        ],
        [
          "name / form",
          "string",
          "每个已确认标签提交一个同名字段，草稿不提交。"
        ],
        [
          "ref",
          "Ref<HTMLInputElement>",
          "指向输入框。"
        ]
      ],
      "cases": [
        [
          "TravelTags",
          "旅途手帐",
          "为旅行记录添加、删除和还原标签。"
        ],
        [
          "ThemeTags",
          "灵感词库",
          "从推荐词挑选或批量粘贴，试试重复词和清空。"
        ],
        [
          "InviteTags",
          "邀请名单",
          "录入来宾姓名，生成座签后返回编辑。"
        ]
      ]
    },
    "mentions": {
      "intro": "在多行文本中输入 @ 调出建议。用方向键选择并按 Enter 插入，保留光标后方的文字。也可用 # 标记话题。",
      "props": [
        [
          "mode",
          "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "options",
          "readonly (string | MentionOption)[]",
          "字符串或选项对象，可附带名称、图标、说明和禁用状态。"
        ],
        [
          "prefix",
          "string",
          "唤起提示的前缀，默认为 @。"
        ],
        [
          "value / defaultValue",
          "string",
          "完整的多行文本。"
        ],
        [
          "onChange",
          "(text: string) => void",
          "输入或插入提及时返回新文本。"
        ],
        [
          "onSelect",
          "(value: string, prefix: string) => void",
          "点击或按 Enter 选择候选项后通知。"
        ],
        [
          "rows / maxLength",
          "number",
          "指定行数或限制文本长度。"
        ],
        [
          "readOnly / disabled",
          "boolean",
          "只读与禁用状态下不打开建议。"
        ]
      ],
      "cases": [
        [
          "ReviewMentions",
          "协作评论",
          "提及评审人，发布本地留言"
        ],
        [
          "TopicMentions",
          "话题标签",
          "补全话题并预览手记"
        ],
        [
          "NoteMentions",
          "会议纪要",
          "从会议记录中提取跟进名单"
        ]
      ]
    },
    "autocomplete": {
      "intro": "输入内容筛选建议，方向键高亮，Enter 选中。也可以保留自由输入的内容，按 Esc 收起建议。",
      "props": [
        [
          "mode",
          "text | password | search | textarea | pin | mask | group | tags | mentions | autocomplete",
          "默认 text。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "options",
          "readonly (string | AutoCompleteOption)[]",
          "建议项可带 label、description、icon 和 disabled，选中时写入 value。"
        ],
        [
          "value / defaultValue",
          "string",
          "控制输入文本或设置初始值。"
        ],
        [
          "onChange / onSelect",
          "(value: string) => void",
          "输入和选择都会触发 onChange，选中建议时还会触发 onSelect。"
        ],
        [
          "filter",
          "boolean",
          "默认按值、名称和描述匹配。接入远程结果时可关闭本地过滤。"
        ],
        [
          "loading / disabled",
          "boolean",
          "等待建议或禁用输入。"
        ],
        [
          "emptyText",
          "string",
          "没有匹配项时的提示文字。"
        ]
      ],
      "cases": [
        [
          "CityComplete",
          "城市速查",
          "输入拼音或城市名，将目的地加入行程"
        ],
        [
          "MailComplete",
          "邮箱补全",
          "选择邮箱后缀，添加收件人"
        ],
        [
          "CommandComplete",
          "快捷指令",
          "输入指令，为笔记重点添加高亮"
        ]
      ]
    }
  },
  "NumberInput": {
    "number": {
      "intro": "直接输入数字，或用加减按钮和上下方向键微调。按 Enter 或离开输入框时，数值会按步长和上下限校正。",
      "props": [
        [
          "mode",
          "number | currency | percent | range | unit | scientific",
          "默认 number。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "currency",
          "string",
          "货币模式使用 ISO 货币代码，默认 CNY。"
        ],
        [
          "precision",
          "number",
          "控制小数位。百分比模式下 12.5 显示为 12.50%。"
        ],
        [
          "value / defaultValue",
          "number | null",
          "受控值或初始值。空值用 null 表示。"
        ],
        [
          "min / max",
          "number",
          "限制上下界。用 Home 和 End 直达已设置的边界。"
        ],
        [
          "step",
          "number",
          "步长默认为 1，支持小数。"
        ],
        [
          "suffix",
          "ReactNode",
          "在数值后显示单位。"
        ],
        [
          "readOnly / disabled",
          "boolean",
          "只读时保留焦点，禁用时跳过焦点。"
        ],
        [
          "onChange",
          "(value: number | null) => void",
          "传回数值，清空时返回 null。"
        ]
      ],
      "cases": [
        [
          "SeatCount",
          "活动席位",
          "调整预约人数，查看剩余席位"
        ],
        [
          "WorkHours",
          "工时分配",
          "按半小时调整设计工时，预留机动时间"
        ],
        [
          "CanvasSize",
          "画布尺寸",
          "锁定比例调整宽高，交换方向"
        ]
      ]
    },
    "currency": {
      "intro": "输入金额并按币种格式化。切换币种可检查不同货币的小数位与分组方式。",
      "props": [
        [
          "mode",
          "number | currency | percent | range | unit | scientific",
          "默认 number。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "currency",
          "string",
          "货币模式使用 ISO 货币代码，默认 CNY。"
        ],
        [
          "precision",
          "number",
          "控制小数位。百分比模式下 12.5 显示为 12.50%。"
        ],
        [
          "value / defaultValue",
          "number | null",
          "受控值或初始值。空值用 null 表示。"
        ],
        [
          "min / max",
          "number",
          "限制上下界。用 Home 和 End 直达已设置的边界。"
        ],
        [
          "step",
          "number",
          "步长默认为 1，支持小数。"
        ],
        [
          "suffix",
          "ReactNode",
          "在数值后显示单位。"
        ],
        [
          "readOnly / disabled",
          "boolean",
          "只读时保留焦点，禁用时跳过焦点。"
        ],
        [
          "onChange",
          "(value: number | null) => void",
          "传回数值，清空时返回 null。"
        ]
      ],
      "cases": [
        [
          "CurrencyAmount",
          "货币金额",
          "编辑单价、切换币种，失焦后显示千分位与小数位。"
        ]
      ]
    },
    "percent": {
      "intro": "输入百分数并联动计算。数值 12.5 表示 12.5%，精度控制显示的小数位。",
      "props": [
        [
          "mode",
          "number | currency | percent | range | unit | scientific",
          "默认 number。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "currency",
          "string",
          "货币模式使用 ISO 货币代码，默认 CNY。"
        ],
        [
          "precision",
          "number",
          "控制小数位。百分比模式下 12.5 显示为 12.50%。"
        ],
        [
          "value / defaultValue",
          "number | null",
          "受控值或初始值。空值用 null 表示。"
        ],
        [
          "min / max",
          "number",
          "限制上下界。用 Home 和 End 直达已设置的边界。"
        ],
        [
          "step",
          "number",
          "步长默认为 1，支持小数。"
        ],
        [
          "suffix",
          "ReactNode",
          "在数值后显示单位。"
        ],
        [
          "readOnly / disabled",
          "boolean",
          "只读时保留焦点，禁用时跳过焦点。"
        ],
        [
          "onChange",
          "(value: number | null) => void",
          "传回数值，清空时返回 null。"
        ]
      ],
      "cases": [
        [
          "PercentRate",
          "百分比",
          "调整折扣比例，查看原价、优惠金额与实付金额。"
        ]
      ]
    },
    "range": {
      "intro": "设置数值上下限，支持单边不限与区间约束。",
      "props": [
        [
          "mode",
          "number | currency | percent | range | unit | scientific",
          "默认 number。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "currency",
          "string",
          "货币模式使用 ISO 货币代码，默认 CNY。"
        ],
        [
          "precision",
          "number",
          "控制小数位。百分比模式下 12.5 显示为 12.50%。"
        ],
        [
          "value / defaultValue",
          "[number | null, number | null]",
          "按下限、上限顺序传入。null 表示不限。"
        ],
        [
          "onChange",
          "(range: [number | null, number | null]) => void",
          "两端联动，任一端编辑时提交整个区间。"
        ],
        [
          "format",
          "number | currency | percent",
          "指定两端显示格式。"
        ],
        [
          "min / max",
          "number",
          "限制上下界。用 Home 和 End 直达已设置的边界。"
        ],
        [
          "step",
          "number",
          "步长默认为 1，支持小数。"
        ],
        [
          "suffix",
          "ReactNode",
          "在数值后显示单位。"
        ],
        [
          "readOnly / disabled",
          "boolean",
          "只读时保留焦点，禁用时跳过焦点。"
        ],
        [
          "mode=\"range\"",
          "value / defaultValue / onChange",
          "传入 [下限, 上限]，支持 null 表示不限。上下界互相约束，name 以 [0]、[1] 提交。format 可设 number、currency、percent。"
        ]
      ],
      "cases": [
        [
          "IntervalBudget",
          "预算区间",
          "上下限联动，支持单边不限和快捷预算范围。"
        ]
      ]
    },
    "unit": {
      "intro": "切换显示单位，通过换算系数保留基准数值。",
      "props": [
        [
          "mode",
          "number | currency | percent | range | unit | scientific",
          "默认 number。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "currency",
          "string",
          "货币模式使用 ISO 货币代码，默认 CNY。"
        ],
        [
          "precision",
          "number",
          "控制小数位。百分比模式下 12.5 显示为 12.50%。"
        ],
        [
          "value / defaultValue",
          "number | null",
          "受控值或初始值。空值用 null 表示。"
        ],
        [
          "min / max",
          "number",
          "限制上下界。用 Home 和 End 直达已设置的边界。"
        ],
        [
          "step",
          "number",
          "步长默认为 1，支持小数。"
        ],
        [
          "suffix",
          "ReactNode",
          "在数值后显示单位。"
        ],
        [
          "readOnly / disabled",
          "boolean",
          "只读时保留焦点，禁用时跳过焦点。"
        ],
        [
          "onChange",
          "(value: number | null) => void",
          "传回数值，清空时返回 null。"
        ],
        [
          "mode=\"unit\"",
          "units: { value, label, scale }[]",
          "scale 是每个显示单位包含的基准单位数。value、min、max 与提交值保持基准单位，step、precision 作用于显示值。"
        ],
        [
          "unit / defaultUnit / onUnitChange",
          "string / string / (unit: string) => void",
          "受控或非受控切换单位，换算显示时保留原始数值。"
        ]
      ],
      "cases": [
        [
          "MeasureUnits",
          "单位切换",
          "在克与千克之间换算，始终按克提交。"
        ]
      ]
    },
    "scientific": {
      "intro": "输入指数形式的数值，失焦后按精度展示尾数。",
      "props": [
        [
          "mode",
          "number | currency | percent | range | unit | scientific",
          "默认 number。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "currency",
          "string",
          "货币模式使用 ISO 货币代码，默认 CNY。"
        ],
        [
          "precision",
          "number",
          "控制小数位。百分比模式下 12.5 显示为 12.50%。"
        ],
        [
          "value / defaultValue",
          "number | null",
          "受控值或初始值。空值用 null 表示。"
        ],
        [
          "min / max",
          "number",
          "限制上下界。用 Home 和 End 直达已设置的边界。"
        ],
        [
          "step",
          "number",
          "步长默认为 1，支持小数。"
        ],
        [
          "suffix",
          "ReactNode",
          "在数值后显示单位。"
        ],
        [
          "readOnly / disabled",
          "boolean",
          "只读时保留焦点，禁用时跳过焦点。"
        ],
        [
          "onChange",
          "(value: number | null) => void",
          "传回数值，清空时返回 null。"
        ],
        [
          "mode=\"scientific\"",
          "precision / step",
          "输入 1.2e-6 形式的数值，失焦用科学计数法显示。precision 控制尾数展示位数，step 仅用于增减操作。"
        ]
      ],
      "cases": [
        [
          "LabScientific",
          "科学计数法",
          "输入正负指数，失焦格式化，保留原始精度。"
        ]
      ]
    }
  },
  "Select": {
    "single": {
      "intro": "用单选菜单从一组选项中选择一项。方向键浏览，Enter 确认，Esc 收起。试试图标、分组和联动选择。",
      "props": [
        [
          "mode",
          "single | multiple | search | table | dialog | tree | cascader",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string | number",
          "选项值应唯一。父选项变化时，记得重置失效的子选项。"
        ],
        [
          "onChange",
          "ChangeEventHandler<HTMLSelectElement>",
          "从事件的 currentTarget.value 读取字符串。ref 指向负责表单提交的 select。"
        ],
        [
          "leading / optionIcon",
          "ReactNode / (value: string) => ReactNode",
          "分别设置触发器前置内容、各选项的图标。"
        ],
        [
          "multiple / size",
          "boolean / number",
          "多选或 size 大于 1 时显示原生列表。单选时 className 作用于外层容器。"
        ]
      ],
      "cases": [
        [
          "IssuePriority",
          "任务优先级",
          "调整优先级，查看响应时限"
        ],
        [
          "RegionPair",
          "城市联动",
          "切换城市，更新可选场地"
        ],
        [
          "GroupedOwner",
          "分组选择",
          "选择负责人，查看本周排期"
        ]
      ]
    },
    "multiple": {
      "intro": "搜索并连续选中多个选项，Esc 收起列表。点击标签上的移除按钮或在搜索框为空时按退格键可撤销选择。",
      "props": [
        [
          "mode",
          "single | multiple | search | table | dialog | tree | cascader",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "virtual",
          "boolean",
          "长列表仅渲染可见选项。"
        ],
        [
          "options",
          "readonly (string | MultiSelectOption)[]",
          "可使用字符串或提供 value 与可选的 label、description、icon 和 disabled。"
        ],
        [
          "value / defaultValue",
          "readonly string[]",
          "已选标识列表，支持受控或初始值。"
        ],
        [
          "onChange",
          "(values: string[]) => void",
          "选择、移除或清空后返回完整列表。"
        ],
        [
          "maxCount",
          "number",
          "限制可选数量，达到上限后仍可移除。"
        ],
        [
          "searchable / clearable",
          "boolean",
          "默认显示搜索和清空功能。"
        ],
        [
          "name / form",
          "string",
          "表单使用同一字段名分别提交已选值。"
        ]
      ],
      "cases": [
        [
          "GuestMulti",
          "嘉宾邀请",
          "搜索嘉宾，确认邀请名单"
        ],
        [
          "RouteMulti",
          "漫游偏好",
          "选择三个兴趣，定制周末路线"
        ],
        [
          "FilterMulti",
          "内容筛选",
          "按类型过滤素材并清空条件"
        ]
      ]
    },
    "search": {
      "intro": "输入关键词检索本地或远程选项。可启用虚拟滚动，并在查询更新时取消过期请求。",
      "props": [
        [
          "mode",
          "single | multiple | search | table | dialog | tree | cascader",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "options",
          "(string | MultiSelectOption)[]",
          "本地选项，或使用 loadOptions 按关键词加载。"
        ],
        [
          "value / defaultValue",
          "string",
          "当前值或初始值。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "选择时返回选项值。"
        ],
        [
          "loadOptions",
          "(query, signal) => Promise<options>",
          "搜索时异步获取候选项，支持取消过期请求。"
        ],
        [
          "virtual / clearable",
          "boolean",
          "长列表仅渲染可见行，允许清空选中值。"
        ]
      ],
      "cases": [
        [
          "RemoteDirectory",
          "远程搜索",
          "模拟异步查询成员，输入新关键词时取消上次请求。"
        ],
        [
          "VirtualLocations",
          "虚拟长列表",
          "在一万个库位中搜索或滚动，按 Home、End 快速定位。"
        ]
      ]
    },
    "table": {
      "intro": "对照多列信息检索、选择记录，或按输入创建选项。",
      "props": [
        [
          "mode",
          "single | multiple | search | table | dialog | tree | cascader",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "options / columns",
          "{ value, label, fields?, disabled? }[] / { key, title }[]",
          "首列使用 label，附加列按 key 读取 fields，搜索同时匹配编号、名称与字段。"
        ],
        [
          "multiple / pageSize",
          "boolean / number",
          "跨页保留多选，默认每页 5 条。"
        ],
        [
          "value / defaultValue / onChange",
          "string | string[]",
          "单选提交记录编号，多选按选择顺序提交编号数组。"
        ],
        [
          "allowCreate / onCreate",
          "boolean / (option) => void",
          "无同名或同编号时允许创建，确认后回调以便持久化。"
        ]
      ],
      "cases": [
        [
          "RecordLookup",
          "表格选择客户",
          "搜索客户名称、编号或所属地区，对照多列信息后选择。"
        ],
        [
          "CreateChoice",
          "随输入创建选项",
          "输入新标签后创建并选中，重复名称会自动匹配已有选项。"
        ]
      ]
    },
    "dialog": {
      "intro": "在弹窗中跨页选择记录，确认后提交，取消时保留原值。",
      "props": [
        [
          "mode",
          "single | multiple | search | table | dialog | tree | cascader",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "options / columns",
          "{ value, label, fields?, disabled? }[] / { key, title }[]",
          "首列使用 label，附加列按 key 读取 fields，搜索同时匹配编号、名称与字段。"
        ],
        [
          "multiple / pageSize",
          "boolean / number",
          "跨页保留多选，默认每页 5 条。"
        ],
        [
          "value / defaultValue / onChange",
          "string | string[]",
          "单选提交记录编号，多选按选择顺序提交编号数组。"
        ],
        [
          "allowCreate / onCreate",
          "boolean / (option) => void",
          "无同名或同编号时允许创建，确认后回调以便持久化。"
        ]
      ],
      "cases": [
        [
          "CrossPagePicker",
          "跨页分配成员",
          "在弹窗内翻页、搜索、全选本页，确认前可以取消更改。"
        ]
      ]
    },
    "tree": {
      "intro": "在浮层中搜索层级数据，按左右键展开或收起分支。可限定只能选择末级节点，并把完整路径显示在输入区域。",
      "props": [
        [
          "mode",
          "single | multiple | search | table | dialog | tree | cascader",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items",
          "readonly TreeNode[]",
          "节点包含 value、label 和可选的 children、icon、disabled。"
        ],
        [
          "value / defaultValue",
          "string",
          "当前或初始选中的节点标识。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "选中返回节点标识，清空返回空字符串。"
        ],
        [
          "leafOnly / showPath",
          "boolean",
          "仅允许末级节点或显示完整路径，默认均关闭。"
        ],
        [
          "searchable / clearable",
          "boolean",
          "默认支持搜索、清空选择。"
        ],
        [
          "defaultExpanded",
          "readonly string[]",
          "初始展开的节点标识。"
        ]
      ],
      "cases": [
        [
          "TeamSelect",
          "团队成员",
          "搜索团队成员，指派评审人"
        ],
        [
          "ArchiveSelect",
          "文稿归档",
          "展开多级目录，确认文稿位置"
        ],
        [
          "TopicSelect",
          "课程分类",
          "按主题浏览课程并收藏"
        ]
      ]
    },
    "cascader": {
      "intro": "按层级选择一个完整路径。切换上级可以重新选取下级，选到末级后才会更新结果。按 Esc 放弃本次浏览。",
      "props": [
        [
          "mode",
          "single | multiple | search | table | dialog | tree | cascader",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "options",
          "readonly TreeNode[]",
          "与树共用节点结构。从根节点开始逐级进入 children。"
        ],
        [
          "value / defaultValue",
          "readonly string[]",
          "受控路径或初始路径。每一项都是对应层级的 value。"
        ],
        [
          "onChange",
          "(path: string[]) => void",
          "选择末级后返回完整路径，清空时返回空数组。"
        ],
        [
          "disabled / clearable",
          "boolean",
          "禁用整个控件或隐藏清空操作，默认允许清空。"
        ],
        [
          "name / placeholder",
          "string",
          "设置 name 后按路径顺序提交同名字段，可用 FormData.getAll(name) 读取。"
        ]
      ],
      "cases": [
        [
          "VenueCascader",
          "会议场地",
          "选择城市与会议空间"
        ],
        [
          "TopicCascader",
          "工单分派",
          "按问题分类查找负责团队"
        ],
        [
          "ArchiveCascader",
          "资料归档",
          "选择归档路径，确认或撤销"
        ]
      ]
    }
  },
  "DatePicker": {
    "date": {
      "intro": "在日历上选择日期。方向键按天或周移动，Page Up 和 Page Down 切换月份，按 Enter 确认，按 Esc 取消。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "string",
          "使用 YYYY-MM-DD 格式的日期。空字符串表示未选择，不需要转换时区。"
        ],
        [
          "onChange",
          "(date: string) => void",
          "选择后返回日期字符串，清空后返回空字符串。"
        ],
        [
          "min / max",
          "string",
          "限制最早和最晚可选日期，包含两个边界。两个选择器可组合为日期范围。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "默认可清空。禁用后不可展开，也不参与表单提交。"
        ],
        [
          "name / placeholder",
          "string",
          "name 指定表单字段名，placeholder 指定空值文案。请同时关联可见标签。"
        ]
      ],
      "cases": [
        [
          "StudioBooking",
          "预约场次",
          "选择工作坊日期和可用时段"
        ],
        [
          "DeliveryWindow",
          "交付期限",
          "查看 14 天内可选的交付日"
        ],
        [
          "PlanDates",
          "行程日期",
          "联动出发与返程，计算天数"
        ]
      ]
    },
    "datetime": {
      "intro": "在同一面板选择本地日期、小时和分钟，点击确定后再提交。设置时间上下限和分钟步长可以约束预约范围。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "受控或初始值。本地时间格式 YYYY-MM-DDTHH:mm，空字符串表示未选择。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "确认或清空时返回新值。"
        ],
        [
          "min / max",
          "string",
          "可选时间的起止边界，格式与 value 相同。"
        ],
        [
          "minuteStep",
          "number",
          "分钟间隔为 1 到 60，默认 1。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "默认可以清空。可单独禁用选择器。"
        ],
        [
          "name / form / placeholder",
          "string",
          "表单名称、所属表单和空值提示。无效时间不参与提交。"
        ],
        [
          "ref",
          "Ref<HTMLButtonElement>",
          "指向打开浮层的按钮。"
        ]
      ],
      "cases": [
        [
          "FlightDateTime",
          "航班提醒",
          "修改起飞时间，选择提前提醒的时长。"
        ],
        [
          "VisitDateTime",
          "预约观星",
          "在跨夜时段按 15 分钟间隔选时间，确认或重新预约。"
        ],
        [
          "LetterDateTime",
          "寄往未来",
          "为信件设置拆封日期和时间，也可以重置表单。"
        ]
      ]
    },
    "week": {
      "intro": "按周选择完整周期。方向键移动，按 Enter 确认，按 Esc 取消。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "string",
          "YYYY-Www。清空为空字符串。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "确认后返回所选值，取消保留原值。"
        ],
        [
          "min / max",
          "string",
          "包含两个边界，格式为 YYYY-Www。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "控制清空按钮与禁用状态。"
        ],
        [
          "name",
          "string",
          "原生表单提交时使用的字段名。"
        ],
        [
          "placeholder",
          "string",
          "空值时的提示文案。"
        ]
      ],
      "cases": [
        [
          "SprintWeek",
          "按周选择",
          "选择 ISO 周，查看周一至周日的迭代安排"
        ]
      ]
    },
    "month": {
      "intro": "按月份选择完整周期。方向键移动，按 Enter 确认，按 Esc 取消。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "string",
          "YYYY-MM。清空为空字符串。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "确认后返回所选值，取消保留原值。"
        ],
        [
          "min / max",
          "string",
          "包含两个边界，格式为 YYYY-MM。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "控制清空按钮与禁用状态。"
        ],
        [
          "name",
          "string",
          "原生表单提交时使用的字段名。"
        ],
        [
          "placeholder",
          "string",
          "空值时的提示文案。"
        ]
      ],
      "cases": [
        [
          "BillingMonth",
          "按月选择",
          "切换账单月，核对按日计费的当月费用"
        ],
        [
          "PeriodReports",
          "切换统计周期",
          "切换月、季度与年，保留当前月份并同步汇总交付量"
        ]
      ]
    },
    "quarter": {
      "intro": "按季度选择完整周期。方向键移动，按 Enter 确认，按 Esc 取消。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "string",
          "YYYY-Qn。清空为空字符串。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "确认后返回所选值，取消保留原值。"
        ],
        [
          "min / max",
          "string",
          "包含两个边界，格式为 YYYY-Qn。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "控制清空按钮与禁用状态。"
        ],
        [
          "name",
          "string",
          "原生表单提交时使用的字段名。"
        ],
        [
          "placeholder",
          "string",
          "空值时的提示文案。"
        ]
      ],
      "cases": [
        [
          "LaunchQuarter",
          "按季度选择",
          "选定发布季度，倒推出准备与试运行月份"
        ]
      ]
    },
    "year": {
      "intro": "按年份选择完整周期。方向键移动，按 Enter 确认，按 Esc 取消。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "string",
          "YYYY。清空为空字符串。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "确认后返回所选值，取消保留原值。"
        ],
        [
          "min / max",
          "string",
          "包含两个边界，格式为 YYYY。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "控制清空按钮与禁用状态。"
        ],
        [
          "name",
          "string",
          "原生表单提交时使用的字段名。"
        ],
        [
          "placeholder",
          "string",
          "空值时的提示文案。"
        ]
      ],
      "cases": [
        [
          "VintageYear",
          "按年选择",
          "按采收年份查看茶叶的陈放年数"
        ]
      ]
    },
    "dates": {
      "intro": "在日历中连续选择多个日期，再次点击可移除。确认后返回日期数组。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "string[]",
          "YYYY-MM-DD。可跨月选择，清空为空数组。"
        ],
        [
          "onChange",
          "(value: string[]) => void",
          "确认后返回所选值，取消保留原值。"
        ],
        [
          "min / max",
          "string",
          "包含两个边界，格式为 YYYY-MM-DD。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "控制清空按钮与禁用状态。"
        ],
        [
          "name",
          "string",
          "原生表单提交时使用的字段名。"
        ],
        [
          "placeholder",
          "string",
          "空值时的提示文案。"
        ]
      ],
      "cases": [
        [
          "PracticeDates",
          "多选日期",
          "跨月选择或移除排练日，确认后汇总场次"
        ]
      ]
    },
    "daterange": {
      "intro": "选择起始日后，悬停或用方向键预览范围，再选一天完成。支持跨月、同日和反向选择，按 Esc 可放弃本次修改。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "readonly [string, string] | null",
          "起止日期使用 YYYY-MM-DD，空值为 null。"
        ],
        [
          "onChange",
          "(range: DateRange | null) => void",
          "第二次选择后按时间先后返回两个日期，清空返回 null。"
        ],
        [
          "min / max",
          "string",
          "允许选择的最早和最晚日期，含边界。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "默认可清空，也可禁用整个控件。"
        ],
        [
          "name",
          "readonly [string, string]",
          "分别提交开始与结束日期的字段名。"
        ]
      ],
      "cases": [
        [
          "TripRange",
          "行程规划",
          "切换周末或跨月行程，估算费用"
        ],
        [
          "StatsRange",
          "访问分析",
          "按统计日期查看每日访问量"
        ],
        [
          "LeaveRange",
          "请假申请",
          "扣除周末后校验剩余额度"
        ]
      ]
    },
    "datetimerange": {
      "intro": "选择本地起止日期和时刻。可以跨天安排，点击确定后一次提交两个时间。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "[string, string] | null",
          "YYYY-MM-DDTHH:mm。按起止顺序传入，清空为 null。"
        ],
        [
          "onChange",
          "(value: [string, string] | null) => void",
          "确认后返回所选值，取消保留原值。"
        ],
        [
          "min / max",
          "string",
          "包含两个边界，格式为 YYYY-MM-DDTHH:mm。"
        ],
        [
          "minuteStep",
          "number",
          "限定可选分钟的间隔。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "控制清空按钮与禁用状态。"
        ],
        [
          "name",
          "string | [string, string]",
          "原生表单提交时使用的字段名。"
        ],
        [
          "placeholder",
          "string",
          "空值时的提示文案。"
        ]
      ],
      "cases": [
        [
          "ExhibitHours",
          "日期时间范围",
          "安排展览开放和闭展时刻，按半小时计算时长"
        ]
      ]
    },
    "weekrange": {
      "intro": "按周选择起止区间。范围包含首尾两个周期，支持跨年选择。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "[string, string] | null",
          "YYYY-Www。按起止顺序传入，清空为 null。"
        ],
        [
          "onChange",
          "(value: [string, string] | null) => void",
          "确认后返回所选值，取消保留原值。"
        ],
        [
          "min / max",
          "string",
          "包含两个边界，格式为 YYYY-Www。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "控制清空按钮与禁用状态。"
        ],
        [
          "name",
          "string | [string, string]",
          "原生表单提交时使用的字段名。"
        ],
        [
          "placeholder",
          "string",
          "空值时的提示文案。"
        ]
      ],
      "cases": [
        [
          "CourseWeeks",
          "周范围",
          "跨年安排课程，按周统计课次"
        ]
      ]
    },
    "monthrange": {
      "intro": "按月份选择起止区间。范围包含首尾两个周期，支持跨年选择。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "[string, string] | null",
          "YYYY-MM。按起止顺序传入，清空为 null。"
        ],
        [
          "onChange",
          "(value: [string, string] | null) => void",
          "确认后返回所选值，取消保留原值。"
        ],
        [
          "min / max",
          "string",
          "包含两个边界，格式为 YYYY-MM。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "控制清空按钮与禁用状态。"
        ],
        [
          "name",
          "string | [string, string]",
          "原生表单提交时使用的字段名。"
        ],
        [
          "placeholder",
          "string",
          "空值时的提示文案。"
        ]
      ],
      "cases": [
        [
          "LeaseMonths",
          "月份范围",
          "试选租期，按起止月份合计租金"
        ]
      ]
    },
    "quarterrange": {
      "intro": "按季度选择起止区间。范围包含首尾两个周期，支持跨年选择。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "[string, string] | null",
          "YYYY-Qn。按起止顺序传入，清空为 null。"
        ],
        [
          "onChange",
          "(value: [string, string] | null) => void",
          "确认后返回所选值，取消保留原值。"
        ],
        [
          "min / max",
          "string",
          "包含两个边界，格式为 YYYY-Qn。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "控制清空按钮与禁用状态。"
        ],
        [
          "name",
          "string | [string, string]",
          "原生表单提交时使用的字段名。"
        ],
        [
          "placeholder",
          "string",
          "空值时的提示文案。"
        ]
      ],
      "cases": [
        [
          "GrowthQuarters",
          "季度范围",
          "切换统计区间，对比各季度的新增会员"
        ]
      ]
    },
    "yearrange": {
      "intro": "按年份选择起止区间。范围包含首尾两个周期，支持跨年选择。",
      "props": [
        [
          "type",
          "date | datetime | week | month | quarter | year | dates | daterange | datetimerange | weekrange | monthrange | quarterrange | yearrange",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "shortcuts",
          "readonly { label: string, value: T }[]",
          "T 与当前选择值同形。超出 min、max 或不符合步长的快捷项不可选。"
        ],
        [
          "value / defaultValue",
          "[string, string] | null",
          "YYYY。按起止顺序传入，清空为 null。"
        ],
        [
          "onChange",
          "(value: [string, string] | null) => void",
          "确认后返回所选值，取消保留原值。"
        ],
        [
          "min / max",
          "string",
          "包含两个边界，格式为 YYYY。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "控制清空按钮与禁用状态。"
        ],
        [
          "name",
          "string | [string, string]",
          "原生表单提交时使用的字段名。"
        ],
        [
          "placeholder",
          "string",
          "空值时的提示文案。"
        ]
      ],
      "cases": [
        [
          "MuseumYears",
          "年份范围",
          "按创作年份筛选展品，查看入选作品"
        ]
      ]
    }
  },
  "TimePicker": {
    "single": {
      "intro": "分别选择小时和分钟，点击确定写入时间。可以用方向键调整，按 Enter 确认或按 Esc 放弃本次修改。",
      "props": [
        [
          "mode",
          "single | range | slots | duration",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "24 小时制 HH:mm，空字符串表示未选择。"
        ],
        [
          "min / max",
          "string",
          "以 HH:mm 限制当天可选范围。"
        ],
        [
          "minuteStep",
          "number",
          "每小时从 00 分起，按 1 至 60 分钟的间隔生成选项。"
        ],
        [
          "clearable",
          "boolean",
          "默认允许清空。"
        ],
        [
          "placeholder / disabled",
          "string / boolean",
          "设置空值提示和禁用状态。"
        ],
        [
          "onChange",
          "(time: string) => void",
          "确认时返回时间，清空时返回空字符串。"
        ]
      ],
      "cases": [
        [
          "ReminderTime",
          "阅读提醒",
          "选择常用时间，暂停或恢复提醒"
        ],
        [
          "OfficeHours",
          "会议时段",
          "联动起止时间，计算会议时长"
        ],
        [
          "FocusClock",
          "专注计时",
          "调整开始时间，查看跨日结果"
        ]
      ]
    },
    "range": {
      "intro": "在一个面板内调整起止时分。确认后一次性提交两个时间，夜间时段可开启跨午夜。",
      "props": [
        [
          "mode",
          "single | range | slots | duration",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "readonly [string, string] | null",
          "一对 HH:mm 格式的本地时间，空值为 null。"
        ],
        [
          "onChange",
          "(range: TimeRange | null) => void",
          "确认或清空时返回，取消不会提交更改。"
        ],
        [
          "min / max",
          "string",
          "两个端点均受最早和最晚时间限制。"
        ],
        [
          "minuteStep",
          "number",
          "分钟步长，1 至 60，默认 1。"
        ],
        [
          "allowOvernight",
          "boolean",
          "默认关闭。打开后较早的结束时间视为次日，起止不能相同。"
        ],
        [
          "name / form",
          "readonly [string, string] / string",
          "分别提交开始和结束字段，可关联外部表单。"
        ],
        [
          "placeholder",
          "string",
          "默认显示“选择时间范围”。"
        ],
        [
          "disabled / clearable",
          "boolean",
          "默认启用并允许清空。"
        ],
        [
          "ref",
          "Ref<HTMLButtonElement>",
          "指向触发按钮。"
        ]
      ],
      "cases": [
        [
          "StudyRange",
          "自习时段",
          "按一刻钟调整起止时间，查看自习时长。"
        ],
        [
          "NightRange",
          "夜间静音",
          "切换工作日与周末的跨夜静音计划。"
        ],
        [
          "StudioRange",
          "录音棚预约",
          "在营业时间内预约，体验清空和表单重置。"
        ]
      ]
    },
    "slots": {
      "intro": "按组展示可预约的时段、剩余名额和不可选原因，返回时刻字符串。",
      "props": [
        [
          "mode",
          "single | range | slots | duration",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "options",
          "readonly (TimeSlotOption | string)[]",
          "字符串直接作为时段值。对象使用唯一且非空的 value，label 为显示文字，group 为分组名，hint 可补充说明。"
        ],
        [
          "TimeSlotOption.remaining / disabled",
          "number / boolean",
          "剩余名额为零时显示已满。disabled 可手动暂停预约，设置 hint 说明原因。不可预约的时段仍可查看。"
        ],
        [
          "value / defaultValue",
          "string",
          "受控值或初始值，空字符串表示未选择。选项变化后失效的时段会标为不可预约。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "点击或按 Enter、空格立即选择。方向键移动焦点，Home 和 End 跳至首尾，Esc 关闭。"
        ],
        [
          "placeholder / clearable / disabled",
          "string / boolean / boolean",
          "自定义未选择时的提示。默认可清空，清空返回空字符串。可禁用整个选择器。"
        ],
        [
          "name / form / ref",
          "string / string / Ref<HTMLButtonElement>",
          "提交选项的 value，不提交已失效的值。引用指向触发按钮。"
        ]
      ],
      "cases": [
        [
          "StudioTimeSlots",
          "影棚预约",
          "选择拍摄时段，模拟预订最后一个名额，再取消或重新预约。"
        ],
        [
          "DeliveryTimeSlots",
          "配送时间窗",
          "切换配送日期，比较不同时间窗的运费与可用状态。"
        ],
        [
          "GuidedTimeSlots",
          "展馆导览",
          "调整同行人数，按剩余名额查找合适的导览场次。"
        ]
      ]
    },
    "duration": {
      "intro": "使用小时、分钟或快捷选项录入一段时长，按分钟返回，支持步长和上下限。",
      "props": [
        [
          "mode",
          "single | range | slots | duration",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "number | null",
          "以总分钟数表示时长，可超过 24 小时。0 表示零分钟，null 表示未选择。"
        ],
        [
          "min / max / step",
          "number",
          "总分钟数上下限和步长。默认从 0 分钟起每次增加 1 分钟。步长以最小值为起点。"
        ],
        [
          "presets",
          "readonly number[]",
          "常用时长的分钟数，默认提供 15、30、45、60、90、120。自动去重并隐藏不符合限制的值，空数组隐藏快捷区。"
        ],
        [
          "onChange",
          "(minutes: number) => void",
          "手动填写小时和 0 至 59 分钟，或用上下键调整。按 Enter 或点确定后返回有效总分钟数，取消或 Esc 放弃修改。"
        ],
        [
          "placeholder / disabled",
          "string / boolean",
          "设置未选择时的提示或禁用整个选择器。"
        ],
        [
          "name / form / ref",
          "string / string / Ref<HTMLButtonElement>",
          "按总分钟数提交有效值。重置时恢复非受控初值，引用指向触发按钮。"
        ]
      ],
      "cases": [
        [
          "SessionDuration",
          "练习计划",
          "按五分钟步长安排练习，查看距离每日目标还有多久。"
        ],
        [
          "RentalDuration",
          "器材租用",
          "按半小时计费，选择租期，调整数量并生成报价。"
        ],
        [
          "ShiftDuration",
          "跨夜排班",
          "选择开班时间和工作时长，计算次日下班时间与休息安排。"
        ]
      ]
    }
  },
  "Checkbox": {
    "single": {
      "intro": "用复选框管理多项独立选择。试试批量操作、必须保留的通知和逐步解锁的任务。",
      "props": [
        [
          "mode",
          "single | group | card",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "checked / defaultChecked",
          "boolean",
          "用 checked 控制当前状态，defaultChecked 指定初始状态。"
        ],
        [
          "onChange",
          "ChangeEventHandler<HTMLInputElement>",
          "通过 currentTarget.checked 读取勾选结果。"
        ],
        [
          "ref",
          "Ref<HTMLInputElement>",
          "用 ref 设置原生 indeterminate 属性，呈现部分选中的状态。"
        ],
        [
          "disabled",
          "boolean",
          "禁用项不能切换，批量操作时应单独处理。"
        ]
      ],
      "cases": [
        [
          "BatchSelect",
          "批量选择",
          "切换全选、半选与单项选择"
        ],
        [
          "NotificationPrefs",
          "通知偏好",
          "修改订阅，保存或恢复设置"
        ],
        [
          "LaunchChecklist",
          "任务清单",
          "完成前置任务，解锁最后一步"
        ]
      ]
    },
    "group": {
      "intro": "用一组复选框收集多个值。全选只影响可用项，选项达到上限后仍可取消已有选择。",
      "props": [
        [
          "mode",
          "single | group | card",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "options",
          "readonly (string | CheckboxGroupOption)[]",
          "字符串或包含 value、label、description、icon、disabled 的选项。"
        ],
        [
          "value / defaultValue",
          "readonly string[]",
          "受控或初始选择，按选项顺序输出。"
        ],
        [
          "onChange",
          "(values: string[]) => void",
          "选择变化时返回值数组。"
        ],
        [
          "checkAll / maxCount",
          "boolean / number",
          "可显示全选和半选。最大可选数包含已选禁用项，全选会超限时不可用。"
        ],
        [
          "direction",
          "horizontal | vertical",
          "默认水平排列并自动换行。"
        ],
        [
          "name / form / disabled",
          "原生表单属性",
          "同名多值提交，保留固定已选项。禁用整组时不提交。"
        ],
        [
          "ref",
          "Ref<HTMLDivElement>",
          "指向 role 为 group 的容器。"
        ]
      ],
      "cases": [
        [
          "KitChecks",
          "出行装备",
          "勾选单件或全选装备，查看准备进度。"
        ],
        [
          "StageChecks",
          "演出选曲",
          "挑选最多三首曲子，生成曲单后继续编辑。"
        ],
        [
          "DigestChecks",
          "订阅偏好",
          "选择感兴趣的消息，保存偏好或恢复默认。"
        ]
      ]
    },
    "card": {
      "intro": "同时选择多张卡片，可限制数量或全选。方向键和 Home、End 移动焦点，空格键切换选中状态。",
      "props": [
        [
          "mode",
          "single | group | card",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "readonly string[]",
          "受控或默认选中的选项值列表。"
        ],
        [
          "onChange",
          "(values: string[]) => void",
          "按选项顺序返回选中值。已勾选的禁用项随结果保留。"
        ],
        [
          "maxCount",
          "number",
          "到达上限后，其余未选项暂时不可用。已选的固定项也占用名额。"
        ],
        [
          "checkAll",
          "boolean",
          "显示全选和部分选中状态。只切换可用项，超出上限时不能全选。"
        ],
        [
          "options",
          "readonly (string | { value: string; label?: string; description?: string; icon?: ReactNode; disabled?: boolean })[]",
          "每项 value 唯一。图标用于辅助辨认，说明作为无障碍描述。"
        ],
        [
          "columns",
          "'auto' | 1 | 2 | 3 | 4",
          "默认随可用宽度排列。指定列数为上限，窄容器会自动换行。"
        ],
        [
          "disabled",
          "boolean",
          "禁用整组，保留选择且不随表单提交。"
        ],
        [
          "name / form",
          "string",
          "提交字段名及关联表单 ID。非受控时重置表单可恢复默认值。"
        ],
        [
          "aria-label / aria-labelledby",
          "string",
          "用问题或外部标题标识整组卡片。"
        ]
      ],
      "cases": [
        [
          "FeedbackTopicCards",
          "反馈主题",
          "最多选两项，需要补充的内容随主题改变，清空后可重新填写。"
        ],
        [
          "TrailKitCards",
          "徒步行囊",
          "固定必备装备，选配其他用品，观察总重量和负重提示。"
        ],
        [
          "DigestCards",
          "周报订阅",
          "查看全选和部分选择，读取表单中的订阅栏目，重置为默认组合。"
        ]
      ]
    }
  },
  "Radio": {
    "single": {
      "intro": "单选框适合同时展示少量互斥选项。相同 name 的选项组成一组，方向键可以在可用选项中切换。",
      "props": [
        [
          "mode",
          "single | group | card",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "name / value",
          "string",
          "同一组使用相同 name，每个选项使用不同 value。多组并列时可用 useId 生成组名。"
        ],
        [
          "checked / defaultChecked",
          "boolean",
          "受控时比较选项值与当前值。非受控时只给一个选项设置默认选中。"
        ],
        [
          "onChange",
          "ChangeEventHandler<HTMLInputElement>",
          "从 currentTarget.value 获取新选项。"
        ],
        [
          "disabled / required",
          "boolean",
          "禁用项无法选中。必答问题可以使用 required 触发表单校验。"
        ]
      ],
      "cases": [
        [
          "ShippingSpeed",
          "配送方式",
          "选择配送时效，联动费用明细"
        ],
        [
          "ThemeRadio",
          "外观模式",
          "比较浅色、深色和系统外观"
        ],
        [
          "QuizRadio",
          "单选答题",
          "选择答案，查看解析后重试"
        ]
      ]
    },
    "group": {
      "intro": "用一组选项表达互斥选择。可在卡片中补充图标和说明，方向键切换时会跳过禁用项。",
      "props": [
        [
          "mode",
          "single | group | card",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "options",
          "readonly (string | RadioGroupOption)[]",
          "选项的 value 应唯一，可附 label、description、icon 和 disabled。"
        ],
        [
          "value / defaultValue",
          "string",
          "当前选择或初始选择。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "切换后返回新值。"
        ],
        [
          "direction / variant",
          "horizontal | vertical · default | card",
          "默认横向排列，使用默认外观。"
        ],
        [
          "name / form",
          "string",
          "表单提交字段和所属表单的 ID。"
        ],
        [
          "required / disabled",
          "boolean",
          "必选或禁用整组。"
        ],
        [
          "ref",
          "Ref<HTMLDivElement>",
          "指向单选组容器。"
        ]
      ],
      "cases": [
        [
          "TrailRadio",
          "路线难度",
          "对比路线介绍，选定行程后再重新选择。"
        ],
        [
          "SeatRadio",
          "剧院选座",
          "切换座区，查看对应的座位和票价。"
        ],
        [
          "PrintRadio",
          "装帧方式",
          "比较两种装帧，体验禁用选项与表单重置。"
        ]
      ]
    },
    "card": {
      "intro": "用标题、图标与说明比较互斥选项。方向键可跨行选择，跳过禁用卡片，Home 和 End 移至首尾。",
      "props": [
        [
          "mode",
          "single | group | card",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "受控或默认选中的选项值。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "选择新卡片时返回它的 value。"
        ],
        [
          "required",
          "boolean",
          "启用原生表单的必选校验。"
        ],
        [
          "options",
          "readonly (string | { value: string; label?: string; description?: string; icon?: ReactNode; disabled?: boolean })[]",
          "每项 value 唯一。图标用于辅助辨认，说明作为无障碍描述。"
        ],
        [
          "columns",
          "'auto' | 1 | 2 | 3 | 4",
          "默认随可用宽度排列。指定列数为上限，窄容器会自动换行。"
        ],
        [
          "disabled",
          "boolean",
          "禁用整组，保留选择且不随表单提交。"
        ],
        [
          "name / form",
          "string",
          "提交字段名及关联表单 ID。非受控时重置表单可恢复默认值。"
        ],
        [
          "aria-label / aria-labelledby",
          "string",
          "用问题或外部标题标识整组卡片。"
        ]
      ],
      "cases": [
        [
          "FeedbackChannelCards",
          "回访偏好",
          "选择电话回访后补充方便接听的时段，核对并记录回访方式。"
        ],
        [
          "WorkshopCards",
          "工作坊选场",
          "切换场次时跳过已满场次，预约后核对余位，也能取消和改约。"
        ],
        [
          "PlaybackCards",
          "离线清晰度",
          "以单列比较三档画质，调整下载时长并查看空间估算。"
        ]
      ]
    }
  },
  "Slider": {
    "single": {
      "intro": "拖动滑块或点击轨道调整数值。键盘聚焦后，方向键按步长微调，Home 和 End 跳到两端。",
      "props": [
        [
          "mode",
          "single | range",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "vertical",
          "boolean",
          "切换垂直方向，使用 style.height 调整轨道高度。"
        ],
        [
          "value / defaultValue",
          "number",
          "受控值或初始值，默认取最小值。"
        ],
        [
          "min / max",
          "number",
          "默认区间为 0 到 100。"
        ],
        [
          "step",
          "number",
          "默认步长为 1，可使用小数。"
        ],
        [
          "aria-valuetext",
          "string",
          "用带单位的说明朗读当前数值。"
        ],
        [
          "name / disabled",
          "string / boolean",
          "表单字段名和禁用状态。"
        ],
        [
          "onChange",
          "(value: number) => void",
          "拖动或按键调整时返回数值。"
        ]
      ],
      "cases": [
        [
          "SoundSlider",
          "音量调节",
          "拖动滑块，静音后恢复原音量"
        ],
        [
          "TypographySlider",
          "阅读排版",
          "联动字号和行高预览正文"
        ],
        [
          "BudgetSlider",
          "工时预算",
          "在固定预算内平衡设计和开发"
        ],
        [
          "MixVerticalSlider",
          "分轨混音",
          "纵向调整四条音轨的音量，切换混音预设。"
        ]
      ]
    },
    "range": {
      "intro": "拖动两个滑块设定区间，或使用方向键微调。支持垂直排列和键盘操作。",
      "props": [
        [
          "mode",
          "single | range",
          "默认 single。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "vertical",
          "boolean",
          "切换垂直方向，使用 style.height 调整轨道高度。"
        ],
        [
          "value / defaultValue",
          "[number, number]",
          "传入有序的最小值与最大值。"
        ],
        [
          "onChange",
          "(range: [number, number]) => void",
          "任一端变化时返回整个区间。"
        ],
        [
          "labels",
          "[string, string]",
          "分别设置两端的无障碍名称。"
        ],
        [
          "min / max",
          "number",
          "默认区间为 0 到 100。"
        ],
        [
          "step",
          "number",
          "默认步长为 1，可使用小数。"
        ],
        [
          "aria-valuetext",
          "string",
          "用带单位的说明朗读当前数值。"
        ],
        [
          "name / disabled",
          "string / boolean",
          "表单字段名和禁用状态。"
        ]
      ],
      "cases": [
        [
          "FareRangeSlider",
          "票价区间",
          "拖动两端或选择预算，按票价筛选车次。"
        ],
        [
          "DaylightRangeSlider",
          "拍摄时段",
          "以半小时为单位调整起止时间，查看光照变化。"
        ],
        [
          "ClimateVerticalSlider",
          "温室控温",
          "设定温度上下限，切换测温点查看调温建议。"
        ]
      ]
    }
  },
  "Rating": {
    "stars": {
      "intro": "移入星标预览分值，移出恢复已选分数。点击或用方向键打分，可启用半星，支持将已提交的分数切换为只读。",
      "props": [
        [
          "mode",
          "stars | faces | scale",
          "默认 stars。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "number",
          "分数从 0 开始，0 表示尚未评分。"
        ],
        [
          "count",
          "number",
          "星标数量，默认 5，范围 1 至 10。"
        ],
        [
          "allowHalf",
          "boolean",
          "启用半星，键盘每次调整 0.5 分。"
        ],
        [
          "clearable",
          "boolean",
          "默认可以再次点击已选分值或按 Delete 清空。"
        ],
        [
          "readOnly / disabled",
          "boolean",
          "仅展示结果或临时禁用。"
        ],
        [
          "onChange",
          "(value: number) => void",
          "提交新分数时触发，悬停预览不改变结果。"
        ]
      ],
      "cases": [
        [
          "CourseRating",
          "课程评价",
          "半星打分，提交后可再次修改"
        ],
        [
          "MovieRating",
          "电影打分",
          "查看个人打分对均分的影响"
        ],
        [
          "ServiceRating",
          "服务反馈",
          "根据分数切换反馈标签"
        ]
      ]
    },
    "faces": {
      "intro": "用五种表情记录满意度。每个选项带文字说明，支持替换成当前问题的具体感受。",
      "props": [
        [
          "mode",
          "stars | faces | scale",
          "默认 stars。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "number | null",
          "受控值或非受控初值，为 1 至 5 的整数。null 或越界分数显示为未评分。"
        ],
        [
          "labels",
          "readonly string[]",
          "按 1 至 5 分提供五个短标签。缺项使用默认满意度文案。"
        ],
        [
          "clearable",
          "boolean",
          "默认允许再次点击已选项，或按 Delete、退格键清空。关闭后仍可改选。"
        ],
        [
          "onChange",
          "(value: number | null) => void",
          "选择时返回分值，清空时返回 null。悬停预览不提交。"
        ],
        [
          "readOnly / disabled",
          "boolean",
          "只读结果仍会参与表单提交。禁用时禁止操作并排除该字段。"
        ],
        [
          "name / form",
          "string",
          "表单字段名与所属表单的 id。未评分时提交空字符串，重置表单会还原非受控初始值。"
        ],
        [
          "aria-label / aria-labelledby",
          "string",
          "为单选组提供问题名称。Tab 进入，方向键改选，Home 和 End 跳至首尾。"
        ]
      ],
      "cases": [
        [
          "SurveyFaces",
          "调研反馈",
          "选择满意度，按分数追问体验细节，确认后可修改。"
        ],
        [
          "MoodDiary",
          "心情日记",
          "自定义表情含义，按日期独立记录，试试清除与回看。"
        ],
        [
          "WorkshopFaces",
          "工作坊复盘",
          "为多个环节打分，实时计算平均值并用表单重置。"
        ]
      ]
    },
    "scale": {
      "intro": "用 0 至 10 分记录推荐意愿、信心等连续等级。0 是有效分数，空值单独表示尚未回答。",
      "props": [
        [
          "mode",
          "stars | faces | scale",
          "默认 stars。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "number | null",
          "受控值或非受控初值，为 0 至 10 的整数。传 null 清空，越界分数显示为未评分。"
        ],
        [
          "labels",
          "readonly string[]",
          "按分值索引提供刻度说明，0 和 10 的标签常显，中间选项悬停或选中后展示。"
        ],
        [
          "clearable",
          "boolean",
          "默认允许再次点击已选项，或按 Delete、退格键清空。关闭后仍可改选。"
        ],
        [
          "onChange",
          "(value: number | null) => void",
          "选择时返回分值，清空时返回 null。悬停预览不提交。"
        ],
        [
          "readOnly / disabled",
          "boolean",
          "只读结果仍会参与表单提交。禁用时禁止操作并排除该字段。"
        ],
        [
          "name / form",
          "string",
          "表单字段名与所属表单的 id。未评分时提交空字符串，重置表单会还原非受控初始值。"
        ],
        [
          "aria-label / aria-labelledby",
          "string",
          "为单选组提供问题名称。Tab 进入，方向键改选，Home 和 End 跳至首尾。"
        ]
      ],
      "cases": [
        [
          "RecommendScale",
          "推荐意愿",
          "提交一次推荐度调查，查看受访者分组和净推荐值如何变化。"
        ],
        [
          "ConfidenceScale",
          "信心刻度",
          "用自定义刻度记录练习前后两次自评，比较分数变化。"
        ],
        [
          "SurveyResults",
          "答卷回访",
          "切换不同受访者的历史答案，查看只读、锁定与补录状态。"
        ]
      ]
    }
  },
  "Dropdown": {
    "click": {
      "intro": "将相关操作收进一个按钮。点击或用方向键打开菜单，键盘移动时跳过禁用项，按 Esc 关闭。",
      "props": [
        [
          "mode",
          "click | context",
          "默认 click。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "children",
          "ReactElement",
          "单个 Button 或原生 button 作为触发器。"
        ],
        [
          "items",
          "readonly DropdownItem[]",
          "每项包含 value 和 label。可设 icon、disabled、danger 或 divider。"
        ],
        [
          "activeValue",
          "string",
          "标出当前生效的菜单项。"
        ],
        [
          "onSelect",
          "(value: string) => void",
          "执行菜单项时返回标识。"
        ],
        [
          "open / defaultOpen",
          "boolean",
          "受控或初始展开状态。"
        ],
        [
          "onOpenChange",
          "(open: boolean) => void",
          "打开和关闭时通知调用方。"
        ],
        [
          "disabled",
          "boolean",
          "禁用整个菜单。"
        ],
        [
          "items[].children",
          "DropdownItem[]",
          "递归定义子菜单，左右键进入或返回，仅选择叶子项时触发 onSelect。"
        ],
        [
          "searchable",
          "boolean",
          "按路径搜索所有层级，Esc 清空搜索或返回上一级。"
        ],
        [
          "multiple",
          "boolean",
          "选择时保持菜单打开，可连续切换多个条目。"
        ],
        [
          "selectedValues / defaultSelectedValues / onValuesChange",
          "string[] / string[] / (values: string[]) => void",
          "设置已选项或初始选项，并接收新的值数组。"
        ]
      ],
      "cases": [
        [
          "TaskDropdown",
          "任务操作",
          "完成、复制或归档任务，支持撤销"
        ],
        [
          "SortDropdown",
          "资源排序",
          "按更新时间、名称或大小重排列表"
        ],
        [
          "StatusDropdown",
          "在线状态",
          "切换忙碌状态，测试提醒规则"
        ],
        [
          "NestedActions",
          "多级操作菜单",
          "逐级选择导出格式，或直接搜索路径中的关键词。"
        ],
        [
          "FilterActions",
          "多选状态筛选",
          "连续勾选多个状态，列表即时同步筛选结果。"
        ]
      ]
    },
    "context": {
      "intro": "右键、触屏长按或 Shift + F10 唤出操作菜单。菜单会避开视口边缘，可用方向键选择，Esc 关闭。",
      "props": [
        [
          "mode",
          "click | context",
          "默认 click。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "children",
          "ReactNode",
          "可唤出菜单的目标区域。"
        ],
        [
          "items",
          "readonly ContextMenuItem[]",
          "配置 value、label、icon、disabled、danger 或 divider。"
        ],
        [
          "activeValue / onSelect",
          "string / (value: string) => void",
          "标注选中项，执行菜单命令时返回标识。"
        ],
        [
          "openOnClick",
          "boolean",
          "允许轻点或回车打开。开启时触发区域作为按钮，内部请勿再嵌套交互控件。"
        ],
        [
          "disabled / onOpenChange",
          "boolean / (open: boolean) => void",
          "禁用菜单或监听开关状态。"
        ],
        [
          "ref",
          "Ref<HTMLDivElement>",
          "指向触发区域。"
        ]
      ],
      "cases": [
        [
          "ArtMenu",
          "海报操作",
          "右键或长按海报，为山谷换色和装裱。"
        ],
        [
          "FileMenu",
          "文件整理",
          "为插画加星、制作副本或移到回收站。"
        ],
        [
          "DeskMenu",
          "专注桌面",
          "切换桌面壁纸，控制时钟显示。"
        ]
      ]
    }
  },
  "List": {
    "regular": {
      "intro": "为重复内容提供语义化列表和统一的留白。对会插入、删除或换位的数据，建议传入稳定的 rowKey。",
      "props": [
        [
          "mode",
          "regular | sortable | virtual | grouped | indexed",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items",
          "readonly T[]",
          "要展示的数据。"
        ],
        [
          "renderItem",
          "(item: T, index: number) => ReactNode",
          "渲染每行内容，外层已提供 li。"
        ],
        [
          "rowKey",
          "(item: T, index: number) => Key",
          "稳定的行标识，默认使用索引。"
        ],
        [
          "header / footer / empty",
          "ReactNode",
          "页头、页脚与空列表提示。"
        ],
        [
          "size",
          "small | middle | large",
          "行间留白，默认为 middle。"
        ],
        [
          "bordered / split / animated",
          "boolean",
          "外框默认关闭，分隔线与换位动画默认开启。"
        ]
      ],
      "cases": [
        [
          "JournalList",
          "阅读清单",
          "收藏文章，筛选收藏并标记阅读状态。"
        ],
        [
          "TrackList",
          "排练曲目",
          "置顶一首曲子，移除曲目后还原曲序。"
        ],
        [
          "ParcelList",
          "寄件清单",
          "添加待寄物品，全部移除后查看空状态。"
        ]
      ]
    },
    "sortable": {
      "intro": "拖动手柄重排列表，松手提交。也可点按手柄逐步移动，或用空格键拾起、方向键移动、Esc 放弃。",
      "props": [
        [
          "mode",
          "regular | sortable | virtual | grouped | indexed",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items / onChange",
          "readonly T[] / (items: T[]) => void",
          "传入有序数据，落下后接收新数组。取消移动不提交。"
        ],
        [
          "rowKey / rowLabel",
          "(item: T) => Key / (item: T) => string",
          "使用稳定且唯一的键，可读名称用于标注移动手柄。"
        ],
        [
          "renderItem",
          "(item: T, index: number) => ReactNode",
          "根据每项数据和当前位置绘制内容。"
        ],
        [
          "disabled / animated",
          "boolean",
          "禁用移动或关闭默认重排动画，支持减少动态效果。"
        ],
        [
          "empty / ref",
          "ReactNode / Ref<HTMLDivElement>",
          "空状态与容器引用。"
        ]
      ],
      "cases": [
        [
          "SetlistSort",
          "演出曲序",
          "拖动曲目安排开场，切换舞台配色。"
        ],
        [
          "HikeSort",
          "徒步路书",
          "重排途经站，观察路线和里程变化。"
        ],
        [
          "PosterSort",
          "海报图层",
          "调整插画的遮挡关系，锁定满意的顺序。"
        ]
      ]
    },
    "virtual": {
      "intro": "为大量等高数据保留完整滚动距离，按需渲染当前可见行和少量相邻行。请将 itemHeight 设为包含内边距的实际行高。",
      "props": [
        [
          "mode",
          "regular | sortable | virtual | grouped | indexed",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items / renderItem",
          "readonly T[] / (item: T, index: number) => ReactNode",
          "全部数据与单行渲染函数。需要跨滚动保存的状态应由外层持有。"
        ],
        [
          "rowKey",
          "(item: T, index: number) => Key",
          "默认索引，筛选或排序时请返回稳定标识。"
        ],
        [
          "height / itemHeight",
          "number",
          "视口高度和固定行高，默认 240px 和 48px。"
        ],
        [
          "overscan",
          "number",
          "可见区上下各额外渲染的行数，默认 3。"
        ],
        [
          "empty",
          "ReactNode",
          "没有数据时的提示，默认「暂无内容」。"
        ],
        [
          "ref / onScroll",
          "Ref<HTMLDivElement> / UIEventHandler",
          "作用于滚动视口，可通过 scrollTo 定位指定行。"
        ]
      ],
      "cases": [
        [
          "ValleyTrain",
          "山野列车",
          "组合八个组件，挑选目的地，安排并下载旅行计划。"
        ],
        [
          "AtlasVirtual",
          "星图索引",
          "浏览一万条模拟记录，快速跳到中段或末尾。"
        ],
        [
          "RosterVirtual",
          "志愿者名册",
          "按姓名查找志愿者，逐个签到。"
        ],
        [
          "SwatchVirtual",
          "色卡档案",
          "切换色系，滚动取色并查看搭配效果。"
        ]
      ]
    },
    "grouped": {
      "intro": "按字段聚合记录。点击分组标题展开或收起内容，保留各行的输入状态。可用展开组名数组控制多组或单组展示。",
      "props": [
        [
          "mode",
          "regular | sortable | virtual | grouped | indexed",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items / groupBy",
          "readonly T[] / (item: T, index: number) => string",
          "同名的行归入一组，按各组首次出现顺序展示。空白组名归入“未分组”。如需字母顺序，先按首字母排序。"
        ],
        [
          "rowKey",
          "(item: T, index: number) => Key",
          "默认使用原数组下标。搜索、排序或动态增删时请返回唯一且稳定的标识。"
        ],
        [
          "renderItem",
          "(item: T, index: number) => ReactNode",
          "自定义行内容。传入 onItemSelect 后整行成为按钮，此时请避免在内容中放入按钮或输入框。"
        ],
        [
          "selectedKey / defaultSelectedKey",
          "Key | null",
          "选中行的键或初始键。传 null 表示受控清空，和 onItemSelect 一起使用。"
        ],
        [
          "onItemSelect",
          "(item: T, index: number) => void",
          "点击或用 Enter、空格选中一行，返回原始记录和原数组下标。上下键移动焦点，Home 和 End 跳至首尾。"
        ],
        [
          "disabled / isItemDisabled",
          "boolean / (item: T, index: number) => boolean",
          "禁用列表自带的操作或指定行，保留滚动浏览。自定义行内控件的禁用状态由调用方设置。"
        ],
        [
          "empty / aria-label",
          "ReactNode / string",
          "空数据时的提示内容和列表的无障碍名称。"
        ],
        [
          "expandedGroups / defaultExpandedGroups",
          "readonly string[]",
          "受控或初始展开的组名。默认全部展开，传空数组全部收起。"
        ],
        [
          "onExpandedChange",
          "(groups: string[]) => void",
          "组标题切换后返回新的展开组名数组。"
        ],
        [
          "height",
          "number",
          "滚动区域最大高度，单位为像素。省略时随内容撑开。"
        ]
      ],
      "cases": [
        [
          "FeedbackGroups",
          "调研反馈",
          "按主题整理建议，选择反馈标记已跟进，切换到待办视图查看余量。"
        ],
        [
          "PackingGroups",
          "行前核对",
          "按行李类型分组，折叠后保留勾选结果，联动打包进度。"
        ],
        [
          "ReleaseGroups",
          "版本归档",
          "一次展开一个月份，选中版本查看说明。已下线版本只供查阅。"
        ]
      ]
    },
    "indexed": {
      "intro": "侧栏索引定位分组，滚动内容时同步高亮当前位置。支持字母、数字或分类标签。聚焦索引后可用上下键或 Home、End 快速跳转。",
      "props": [
        [
          "mode",
          "regular | sortable | virtual | grouped | indexed",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items / groupBy",
          "readonly T[] / (item: T, index: number) => string",
          "同名的行归入一组，按各组首次出现顺序展示。空白组名归入“未分组”。如需字母顺序，先按首字母排序。"
        ],
        [
          "rowKey",
          "(item: T, index: number) => Key",
          "默认使用原数组下标。搜索、排序或动态增删时请返回唯一且稳定的标识。"
        ],
        [
          "renderItem",
          "(item: T, index: number) => ReactNode",
          "自定义行内容。传入 onItemSelect 后整行成为按钮，此时请避免在内容中放入按钮或输入框。"
        ],
        [
          "selectedKey / defaultSelectedKey",
          "Key | null",
          "选中行的键或初始键。传 null 表示受控清空，和 onItemSelect 一起使用。"
        ],
        [
          "onItemSelect",
          "(item: T, index: number) => void",
          "点击或用 Enter、空格选中一行，返回原始记录和原数组下标。上下键移动焦点，Home 和 End 跳至首尾。"
        ],
        [
          "disabled / isItemDisabled",
          "boolean / (item: T, index: number) => boolean",
          "禁用列表自带的操作或指定行，保留滚动浏览。自定义行内控件的禁用状态由调用方设置。"
        ],
        [
          "empty / aria-label",
          "ReactNode / string",
          "空数据时的提示内容和列表的无障碍名称。"
        ],
        [
          "onIndexChange",
          "(group: string) => void",
          "点击或使用键盘跳转时返回目标组名。手动滚动仅更新高亮。"
        ],
        [
          "height",
          "number",
          "列表与索引区域的最大高度，默认 300 像素。长索引可独立滚动。"
        ]
      ],
      "cases": [
        [
          "ContactIndex",
          "团队通讯录",
          "用首字母快速定位联系人，输入姓名或部门缩小范围，查看分机。"
        ],
        [
          "CityIndex",
          "城市速查",
          "为出发和到达城市分别选址，按地区跳转，自动禁用相同城市。"
        ],
        [
          "ChapterIndex",
          "章节定位",
          "按章节跳转，切换阅读条目同步更新阅读位置和进度。"
        ]
      ]
    }
  },
  "Statistic": {
    "value": {
      "intro": "突出展示单个指标，数值变化时平滑过渡。可以根据单位调整精度、千分位或提供自己的格式化函数。",
      "props": [
        [
          "mode",
          "value | trend | distribution",
          "默认 value。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value",
          "number",
          "目标数值，非有限值显示为破折号。"
        ],
        [
          "title / prefix / suffix",
          "ReactNode",
          "指标标题、数值前缀和后缀。"
        ],
        [
          "precision / locale",
          "number / string",
          "保留 0 到 20 位小数，默认跟随输入精度。地区默认 zh-CN。"
        ],
        [
          "grouping / animated",
          "boolean",
          "分组分隔符和数字动效，默认开启。"
        ],
        [
          "duration",
          "number",
          "过渡时长，默认 620ms。"
        ],
        [
          "formatter / valueStyle",
          "(value: number) => ReactNode / CSSProperties",
          "自定义格式化函数和数值样式。"
        ]
      ],
      "cases": [
        [
          "EnergyStatistic",
          "家庭用电",
          "切换统计周期，查看高峰用电量。"
        ],
        [
          "SeatsStatistic",
          "剧场余座",
          "分层查看余座，临时留位再释放。"
        ],
        [
          "HarvestStatistic",
          "果园采收",
          "采摘不同水果，在克与千克之间换算。"
        ]
      ]
    },
    "trend": {
      "intro": "用紧凑的折线和环比展示指标，移动指针预览，点击或用方向键选中时点。上期为零时显示绝对变化量。",
      "props": [
        [
          "mode",
          "value | trend | distribution",
          "默认 value。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "series",
          "readonly TrendPoint[]",
          "每项包括 label 和数值 value，按提供的顺序绘制，默认选中最后一项。"
        ],
        [
          "selectedIndex / onPointSelect",
          "number / (index: number) => void",
          "受控索引从 0 开始，指针悬停仅预览，点击、触控、键盘移动时提交。"
        ],
        [
          "lowerIsBetter",
          "boolean",
          "越低越好时开启。改变涨跌颜色含义，箭头仍指示变化方向。"
        ],
        [
          "title / prefix / suffix",
          "ReactNode",
          "标题、数值前缀和后缀。"
        ],
        [
          "precision / duration",
          "number",
          "小数位数和数字动画毫秒数。"
        ],
        [
          "animated / grouping",
          "boolean",
          "数字变化动画与千位分隔。"
        ],
        [
          "formatter",
          "(value: number) => ReactNode",
          "自定义输出格式。"
        ],
        [
          "aria-label",
          "string",
          "趋势时点选择控件的名称。"
        ]
      ],
      "cases": [
        [
          "BookingTrend",
          "预约趋势",
          "切换上午与下午场次，选中某天查看还可预约的座位。"
        ],
        [
          "EnergyTrend",
          "能耗追踪",
          "比较节能改造前后的读数，用键盘查看各时段耗电量。"
        ],
        [
          "WaitTrend",
          "候诊时间",
          "为实时队列补入新读数，观察从零开始、持平和回落。"
        ]
      ]
    },
    "distribution": {
      "intro": "展示平均分、各分值的数量与占比。点击分数行筛选记录，再次点击可清除筛选。",
      "props": [
        [
          "mode",
          "value | trend | distribution",
          "默认 value。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "scores",
          "readonly number[]",
          "每个数值代表一次作答。忽略非整数和越界分数，空数据不计作零分。"
        ],
        [
          "scale",
          "'1-5' | '0-10'",
          "默认 1–5 分。使用 0–10 时零分纳入均值。"
        ],
        [
          "selectedScore / onScoreSelect",
          "number | null / (score: number | null) => void",
          "受控选择分数，传 null 取消选择。"
        ],
        [
          "title / aria-label",
          "string",
          "均值标题及分数组名称。"
        ],
        [
          "readOnly",
          "boolean",
          "只显示分布，禁用筛选。"
        ]
      ],
      "cases": [
        [
          "CourseDistribution",
          "课程反馈",
          "切换课程，点选分数查看对应的反馈原文。"
        ],
        [
          "ReferralDistribution",
          "推荐意愿",
          "在 0–10 分范围内投票，查看分布并撤回最新一票。"
        ],
        [
          "ReviewDistribution",
          "数据校对",
          "切换量表，观察空数据、超范围值及小数对统计的影响。"
        ]
      ]
    }
  },
  "Table": {
    "regular": {
      "intro": "用列定义控制单元格。试试筛选、勾选、批量操作、固定列、拖拽排序、调整列宽和合计。",
      "props": [
        [
          "mode",
          "regular | tree | editable | virtual",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "stickyHeader / maxHeight",
          "boolean / number | string",
          "限制滚动区高度时默认固定表头。单独开启 stickyHeader 时高度上限为 360px。"
        ],
        [
          "columns[].fixed",
          "left | right",
          "将列放在对应一侧，支持多列与百分比宽度。剩余空间不足 80px 时释放固定列，避免遮挡。"
        ],
        [
          "rowSelection",
          "boolean | TableRowSelection<T>",
          "启用行选择。可配置 label(row) 和 disabled(row)。表头只切换当前可见且可选的行。"
        ],
        [
          "rowSelection.selectedKeys / defaultSelectedKeys",
          "readonly Key[]",
          "受控或初始选中键。翻页、筛选保留其他行的选择，取消选择清空所有键。"
        ],
        [
          "rowSelection.onChange",
          "(keys: Key[], rows: T[]) => void",
          "返回全部选中键和当前 rows 中选中的可用行。跨页处理请使用 keys。"
        ],
        [
          "rowSelection.actions",
          "(selected: T[], clear: () => void) => ReactNode",
          "已选时显示批量操作。selected 包含当前传入数据中被筛选隐藏的选中行，调用 clear 取消全部选择。"
        ],
        [
          "columns[].filter",
          "(row: T) => string",
          "提取候选值。同列多选取并集，不同列取交集。超过六项时可搜索。"
        ],
        [
          "filters / defaultFilters / onFiltersChange",
          "TableFilters / TableFilters / (next: TableFilters) => void",
          "按列 key 保存字符串数组。空数组表示不限，先筛选再排序和计算汇总。"
        ],
        [
          "columns[].group",
          "string",
          "相邻同名列自动形成一组。跨越固定区域时拆分，不分组的列占两行。"
        ],
        [
          "columns[].span",
          "(row, index, visible) => { rowSpan?: number, colSpan?: number } | undefined",
          "按当前可见顺序在起始单元格指定跨度，覆盖的单元格会自动跳过。合并止于最后一行、固定区边界或已占用单元格。"
        ],
        [
          "columns[].summary",
          "(visible: readonly T[]) => ReactNode",
          "按筛选排序后的全部可见行计算表尾，可同时显示标签、计数、总额。"
        ],
        [
          "reorderable / columnOrder / onColumnOrderChange",
          "boolean / readonly string[] / (keys: string[]) => void",
          "拖动列把手或按左右方向键调序，只在同一固定区内移动。传入列键数组控制顺序。"
        ],
        [
          "resizable / columnWidths / onColumnWidthsChange",
          "boolean / Record<string, number> / (widths: Record<string, number>) => void",
          "拖动分隔线或按左右方向键调整列宽，按住 Shift 加大步长，双击或按 Enter 恢复。按列键保存像素宽度。"
        ],
        [
          "columns[].minWidth / maxWidth",
          "number / number",
          "调整列宽时可设置像素范围，默认 88 至 960。"
        ],
        [
          "rows / rowKey",
          "readonly T[] / (row: T) => Key",
          "每行提供唯一且稳定的标识。排序时跟踪行位置，保留该行内的控件状态。"
        ],
        [
          "columns",
          "readonly TableColumn<T>[]",
          "每列配置 key、title 和 render(row)，可指定 align 和 width。"
        ],
        [
          "columns[].sort",
          "(a: T, b: T) => number",
          "按比较函数排序当前传入的行。和分页一起使用时，如需全局排序，请先排序再截取当前页。"
        ],
        [
          "density / empty",
          "regular | compact / ReactNode",
          "常规或紧凑间距。没有记录时显示自定义内容。"
        ],
        [
          "aria-label",
          "string",
          "为表格提供有意义的名称。"
        ],
        [
          "columnSettings / hiddenColumns / defaultHiddenColumns",
          "boolean / readonly string[]",
          "列设置即时切换可见列，至少保留一列。隐藏列保留原位置、宽度及筛选条件。"
        ],
        [
          "onHiddenColumnsChange",
          "(keys: string[]) => void",
          "按列键同步隐藏状态，适用于权限变化后的展示设置。隐私字段应从数据源移除。"
        ],
        [
          "renderExpanded / expandedKeys / defaultExpandedKeys",
          "(row: T) => ReactNode / readonly Key[]",
          "按行键显示详情，可在表格内部放入子表、摘要或操作。"
        ],
        [
          "onExpandedKeysChange",
          "(keys: Key[]) => void",
          "更新展开行键，排序后保持对应记录。"
        ],
        [
          "manualSorting",
          "boolean",
          "服务端或外部分页时开启。保留排序交互与列标题指示，表格按传入顺序展示，不对单页再次排序。"
        ],
        [
          "multiSort / sortOrders / defaultSortOrders",
          "boolean / readonly SortOrder[]",
          "依次点击列标题指定优先级，每列按升序、降序、取消循环。SortOrder 包含 key 和 direction（ascending 或 descending）。"
        ],
        [
          "onSortOrdersChange",
          "(next: SortOrder[]) => void",
          "返回按优先级排列的排序条件，便于联动服务端查询。"
        ],
        [
          "viewManager",
          "boolean | { views?, defaultViews?, onChange? }",
          "保存、覆盖、恢复或删除多个视图。每项为 { name, value }，value 包含列序、宽度、隐藏列、筛选、排序和行高。默认保存在本次挂载中，可通过 views 与 onChange 持久化。"
        ],
        [
          "cellSelection / onCellSelectionChange",
          "boolean / (range?: TableCellRange) => void",
          "拖动、Shift 加方向键或点扩展选区选择矩形，支持复制和 Esc 清除。范围含 rowKeys、columnKeys 及从零起算的 rowStart、rowEnd、columnStart、columnEnd。"
        ]
      ],
      "cases": [
        [
          "FileLibrary",
          "团队文件",
          "切换目录、添加文件和撤销移除"
        ],
        [
          "ProjectTable",
          "项目进度",
          "排序并更新项目状态"
        ],
        [
          "MemberTable",
          "成员权限",
          "批量调整成员权限"
        ],
        [
          "SearchTable",
          "资源搜索",
          "按关键字筛选，体验空状态"
        ],
        [
          "DispatchTable",
          "配送调度",
          "勾选待派订单，按站点筛选并批量派送，已签收的订单自动锁定。"
        ],
        [
          "StockTable",
          "仓库盘点",
          "横向对照多个仓库时固定货品与总计，向下滚动时保留表头。"
        ],
        [
          "LayoutTable",
          "航班看板",
          "拖动列把手和分隔线，或用方向键调整顺序和宽度，一键恢复布局。"
        ],
        [
          "LedgerTable",
          "门店账簿",
          "按城市和渠道组合筛选，查看分组表头下随结果变化的汇总。"
        ],
        [
          "SettlementTable",
          "工时结算",
          "按项目纵向合并相同项，横向合并小计标签，切换项目核对工时。"
        ],
        [
          "TableWorkspaces",
          "我的工作视图",
          "组合多列排序，隐藏低频字段，展开项目详情。保存不同列宽、行高与筛选条件并来回切换。"
        ]
      ]
    },
    "tree": {
      "intro": "在表格中浏览多级条目。首列展示层级，排序时保留父子关系，在每一层内独立比较。",
      "props": [
        [
          "mode",
          "regular | tree | editable | virtual",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "rows / columns",
          "readonly T[] / readonly TableColumn<T>[]",
          "根行数据和列定义，第一列显示展开控件。"
        ],
        [
          "rowKey / rowLabel",
          "(row: T) => Key / (row: T) => string",
          "全树唯一的标识，以及展开按钮使用的易读行名。"
        ],
        [
          "getChildren",
          "(row: T) => readonly T[] | undefined",
          "默认读取每行的 children。"
        ],
        [
          "expandedKeys / defaultExpandedKeys",
          "readonly Key[]",
          "受控或初始展开的行标识，默认收起。"
        ],
        [
          "onExpandedChange",
          "(keys: Key[]) => void",
          "展开和收起时返回下一组键。"
        ],
        [
          "density / empty",
          "regular | compact / ReactNode",
          "默认标准行距，可配置无数据时的内容。"
        ],
        [
          "ref",
          "Ref<HTMLTableElement>",
          "指向原生表格。"
        ]
      ],
      "cases": [
        [
          "ForestTable",
          "森林样地",
          "展开林带和样方，按株数比较同层记录。"
        ],
        [
          "StudioTable",
          "工作室文件",
          "收藏作品并筛选，保留上层文件夹。"
        ],
        [
          "OrchestraTable",
          "乐团编制",
          "展开声部，查看仍需补齐的乐手。"
        ]
      ]
    },
    "editable": {
      "intro": "直接修改文本或数字单元格。按回车保存，Esc 放弃草稿，校验失败时可以就地修正。",
      "props": [
        [
          "mode",
          "regular | tree | editable | virtual",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "rows / onChange",
          "readonly T[] / (rows: T[]) => void",
          "传入数据并接收更新后的完整数组，保存成功后由调用方更新。"
        ],
        [
          "columns",
          "readonly EditableTableColumn<T>[]",
          "将 editable 设为 true 或传入逐行判断函数，key 对应字符串或数字字段。"
        ],
        [
          "onEditingChange",
          "(editing: boolean) => void",
          "进入和离开单元格编辑时触发，可用于暂停提交外层表单。"
        ],
        [
          "columns[].validate",
          "(text: string, row: T) => string | undefined",
          "返回错误说明可阻止保存。"
        ],
        [
          "rowKey / rowLabel",
          "(row: T) => Key / (row: T) => string",
          "请使用稳定且唯一的键，行名用于标注编辑按钮。"
        ],
        [
          "density / empty",
          "regular | compact / ReactNode",
          "设置行距和空内容。"
        ],
        [
          "disabled",
          "boolean",
          "锁定整张表的编辑功能。"
        ],
        [
          "ref",
          "Ref<HTMLTableElement>",
          "指向原生表格。"
        ],
        [
          "pasteable",
          "boolean",
          "开启选区和批量粘贴。按当前可见行列顺序映射制表符分隔的数据，单值可填满选区。选择起点后按 Ctrl / ⌘ + V，按 Enter 或点铅笔单独编辑。"
        ]
      ],
      "cases": [
        [
          "RecipeTable",
          "烘焙配方",
          "调整材料重量，验证数值并查看配方变化。"
        ],
        [
          "RelayTable",
          "接力名单",
          "编辑队员姓名，锁定名单后停止编辑。"
        ],
        [
          "ReadingTable",
          "阅读计划",
          "编辑每日分钟数，试试取消和保存。"
        ],
        [
          "TablePasteGrid",
          "批量更新排班",
          "选择矩形区域，粘贴多行工时，逐格检查数值与每天总工时。整批通过后一次写入。"
        ]
      ]
    },
    "virtual": {
      "intro": "给大量等高记录设置固定视窗，仅挂载可见行和少量缓冲行。滚动时表头保持可见。",
      "props": [
        [
          "mode",
          "regular | tree | editable | virtual",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "rows / columns",
          "readonly T[] / readonly TableColumn<T>[]",
          "传入行数据和列定义。可在列上配置 sort 比较函数。"
        ],
        [
          "rowKey",
          "(row: T) => Key",
          "每行唯一的稳定标识，用于定位与更新。"
        ],
        [
          "height / rowHeight",
          "number",
          "默认视窗 248px、行高 44px。请保持每行等高。"
        ],
        [
          "overscan / minWidth",
          "number",
          "默认前后各缓冲 3 行。指定最小表宽后，窄屏可横向滚动。"
        ],
        [
          "onRangeChange",
          "(start, end, first) => void",
          "返回可视范围的零基起始索引、结束索引（不含）和首条可见数据。"
        ],
        [
          "empty",
          "ReactNode",
          "无记录时展示的内容。"
        ],
        [
          "ref",
          "Ref<VirtualTableHandle>",
          "scrollToIndex(i) 按排序后的序号定位，scrollToKey(key) 按行标识定位，focus() 聚焦。"
        ]
      ],
      "cases": [
        [
          "StarTable",
          "巡天星表",
          "浏览三万条模拟星表数据，定位末行并按星等排序。"
        ],
        [
          "DiveTable",
          "深海采样",
          "按深度定位采样点，筛选低温记录。"
        ],
        [
          "FrameTable",
          "胶片索引",
          "从一万帧胶片中收藏想要的画面。"
        ]
      ]
    }
  },
  "Calendar": {
    "date": {
      "intro": "在常驻月视图中查看日期标记，按方向键移动焦点，回车选定日期。可限制可选范围，联动当天的安排。",
      "props": [
        [
          "mode",
          "date | schedule",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value / defaultValue",
          "string",
          "当前或初始日期，使用 YYYY-MM-DD。"
        ],
        [
          "onChange",
          "(day: string) => void",
          "选中可用日期时返回日期字符串。"
        ],
        [
          "marks",
          "Readonly<Record<string, string>>",
          "以日期为键，标注安排并提供读屏说明。"
        ],
        [
          "min / max",
          "string",
          "可选日期的起止边界，包含首尾两日。"
        ],
        [
          "disabled",
          "boolean",
          "禁用翻月与选日。"
        ],
        [
          "name / form",
          "string",
          "设置表单字段名及所属表单。"
        ]
      ],
      "cases": [
        [
          "SeaPost",
          "海风邮局",
          "写寄语、选邮戳和纪念日期，生成明信片"
        ],
        [
          "AgendaCalendar",
          "日程安排",
          "查看当天任务，标记进度"
        ],
        [
          "PracticeCalendar",
          "练习打卡",
          "记录练习并回顾打卡日期"
        ],
        [
          "ShowCalendar",
          "展览日历",
          "选择有余位的展览场次并预约"
        ]
      ]
    },
    "schedule": {
      "intro": "在年、月、周、日和资源视图间切换，点选日期检查当天安排。重叠事件分栏，跨日事件按天显示，选择空白时段可发起新增。",
      "props": [
        [
          "mode",
          "date | schedule",
          "默认 date。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "events",
          "readonly ScheduleEvent[]",
          "每项包含唯一字符串 id、标题 title、开始 start 与结束 end。支持 location、description 和 tone，色调可选 primary、info、success、warning、danger。"
        ],
        [
          "start / end",
          "string",
          "格式为 YYYY-MM-DDTHH:mm 或 YYYY-MM-DD HH:mm，不转换时区。两端都只写日期时表示全天，结束时刻不计入占用。无效时间或重复标识会被跳过并提示。"
        ],
        [
          "value / defaultValue / onChange",
          "string / string / (date: string) => void",
          "选中日期为 YYYY-MM-DD。未传入时定位到所选事件或首项事件，没有安排时显示今天。"
        ],
        [
          "view / defaultView / onViewChange",
          "ScheduleView / ScheduleView / (view: ScheduleView) => void",
          "可选 year、month、week、day、resources，默认周视图，每周从周一开始。"
        ],
        [
          "selectedId / defaultSelectedId / onEventSelect",
          "string | null / string | null / (event: ScheduleEvent | null) => void",
          "选中事件会展示时间、地点和说明，清空选择时传 null。"
        ],
        [
          "onSlotSelect",
          "(slot: ScheduleSlot) => void",
          "传入回调启用空白整点时段和新增按钮，返回一小时的 start 与 end。部分占用的时段不可新增，实际写入由调用方完成。"
        ],
        [
          "disabled / aria-label",
          "boolean / string",
          "禁用日历操作，或自定义读屏名称。"
        ],
        [
          "resources",
          "readonly string[]",
          "资源视图按日程 location 分列。可预设空闲资源，点空位时 onSlotSelect 同时返回场地。"
        ],
        [
          "onEventMove",
          "(next, previous) => void",
          "开放周、日和资源视图的非全天事件拖动。Alt + 上下键微调 15 分钟，左右切换日期或资源。宿主负责更新 events。"
        ],
        [
          "onConflict",
          "(next, conflict) => void",
          "同资源时间重叠时提示并拦截移动，首尾相接允许。"
        ]
      ],
      "cases": [
        [
          "StudioSchedule",
          "工作室排期",
          "按周查看并行会议，点选空白小时添加预约，也可撤销临时预约。"
        ],
        [
          "CampusSchedule",
          "校园活动月历",
          "按类别筛选全天活动，切换日期，查看跨日展览与活动地点。"
        ],
        [
          "ShiftSchedule",
          "交接班时间轴",
          "按天检查跨夜班次和交接时段，选择日程后记录交接状态。"
        ],
        [
          "YearPlanner",
          "年度制作计划",
          "查看全年忙闲分布和每月日程数，点击进入月视图。"
        ],
        [
          "ResourcePlanner",
          "场地排期与冲突检查",
          "按场地分栏，跨列拖动或键盘调整预约，支持撤销。"
        ]
      ]
    }
  },
  "Tree": {
    "regular": {
      "intro": "用树形结构浏览层级。点击箭头只切换展开状态，点击名称选择节点。上下键移动焦点，左右键展开、收起或进入相邻层级。",
      "props": [
        [
          "mode",
          "regular | draggable | checkable | organization",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items",
          "readonly TreeNode[]",
          "节点包含全树唯一的 value、label 和可选的 children、icon、disabled。"
        ],
        [
          "value / defaultValue",
          "string",
          "当前选中或初始选中节点的 value。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "选择后返回节点标识。"
        ],
        [
          "expanded / defaultExpanded",
          "readonly string[]",
          "指定展开中的分支，或只设置初始展开值。"
        ],
        [
          "onExpandedChange",
          "(values: string[]) => void",
          "展开状态变化时返回所有已展开的节点标识。"
        ],
        [
          "disabled / aria-label",
          "boolean / string",
          "禁用整棵树，或为树指定可访问名称。"
        ],
        [
          "items[].lazy / loadChildren",
          "boolean / (node, signal) => Promise<TreeNode[]>",
          "首次展开时加载子节点，成功后复用，失败可重试。"
        ],
        [
          "virtual / height",
          "boolean / number",
          "只渲染可视区域和缓冲行，默认虚拟视口高 280px。"
        ],
        [
          "editable / copyable",
          "boolean",
          "允许重命名和复制整棵子树。F2 编辑，Enter 保存，Esc 取消，Ctrl / ⌘ + D 复制。"
        ],
        [
          "onItemsChange",
          "(items: TreeNode[]) => void",
          "编辑或复制后返回新树，写回 items 即可保存。"
        ]
      ],
      "cases": [
        [
          "FileTree",
          "项目文件",
          "切换目录，预览文件内容"
        ],
        [
          "TeamTree",
          "团队名录",
          "按部门查看团队成员"
        ],
        [
          "GuideTree",
          "课程目录",
          "查看章节并更新学习进度"
        ],
        [
          "LazyLibrary",
          "按需展开资料库",
          "首次打开目录加载子节点，收起再展开时复用已加载内容。"
        ],
        [
          "VirtualArchive",
          "大型归档目录",
          "在上万条记录中滚动，使用 Home 和 End 跳转首尾。"
        ],
        [
          "EditDirectory",
          "维护目录结构",
          "重命名节点或复制整个分支，原始节点保持独立。"
        ]
      ]
    },
    "draggable": {
      "intro": "拖到目录中央可将条目移入目录，拖到边缘可调整同级顺序。移动时按左右键改变层级。",
      "props": [
        [
          "mode",
          "regular | draggable | checkable | organization",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items / onChange",
          "readonly TreeNode[] / (items: TreeNode[]) => void",
          "value 全树唯一。存在 children 的节点可接收子项，空文件夹传空数组。"
        ],
        [
          "expanded / defaultExpanded",
          "readonly string[]",
          "受控或初始展开的节点标识。"
        ],
        [
          "onExpandedChange",
          "(keys: string[]) => void",
          "展开和折叠后接收新的节点标识。"
        ],
        [
          "disabled / animated",
          "boolean",
          "禁用移动或关闭默认重排动画，支持减少动态效果。"
        ],
        [
          "empty / ref",
          "ReactNode / Ref<HTMLDivElement>",
          "空状态与容器引用。"
        ]
      ],
      "cases": [
        [
          "ChaptersTree",
          "绘本目录",
          "整理卷与章节，把故事移动到另一卷。"
        ],
        [
          "ArchiveTree",
          "灵感归档",
          "把散落的素材放进文件夹，核对条目数量。"
        ],
        [
          "CastTree",
          "剧组分工",
          "调整小组成员，保留已锁定的分工。"
        ]
      ]
    },
    "checkable": {
      "intro": "按层级勾选多个节点，父节点用半选表示部分子项已选。上下键移动焦点，左右键展开与收起，空格键勾选。搜索后只操作匹配范围，清空搜索会恢复原来的展开状态。",
      "props": [
        [
          "mode",
          "regular | draggable | checkable | organization",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items",
          "readonly TreeNode[]",
          "节点包含全树唯一的 value、名称 label 和可选的 children、icon、disabled。禁用分支不可展开或进入。"
        ],
        [
          "value / defaultValue",
          "readonly string[]",
          "当前或初始勾选的节点标识。级联时可直接传入父节点，禁用分支不参与级联。"
        ],
        [
          "onChange",
          "(values: string[]) => void",
          "按树中顺序返回全部勾选项，包含全选的父节点，不含半选节点。禁用项保留原有选择。"
        ],
        [
          "checkStrictly",
          "boolean",
          "默认 false。开启时父子节点独立选择，父节点不再显示半选。"
        ],
        [
          "expanded / defaultExpanded",
          "readonly string[]",
          "指定展开分支或初始展开分支，默认全部收起。"
        ],
        [
          "onExpandedChange",
          "(values: string[]) => void",
          "切换展开状态时返回所有展开的节点标识。"
        ],
        [
          "disabled / aria-label",
          "boolean / string",
          "禁用整棵树，或为树设置可访问名称。"
        ],
        [
          "searchable / searchPlaceholder",
          "boolean / string",
          "默认支持按名称搜索。命中父节点时保留整个分支。按方向键进入结果，Esc 清除搜索。搜索时的展开操作只在当前搜索内生效。"
        ],
        [
          "name / form",
          "string / string",
          "为每个已勾选且可用的节点提交同名字段。表单重置时恢复非受控初值。"
        ]
      ],
      "cases": [
        [
          "PermissionTree",
          "角色权限",
          "切换角色，按模块批量授权，保留系统锁定的权限并保存调整。"
        ],
        [
          "ShipmentTree",
          "分仓备货",
          "从不同仓库选取物料，搜索货品并汇总待发件数和重量。"
        ],
        [
          "SubscriptionTree",
          "消息订阅",
          "按独立节点订阅汇总与明细，提交或重置表单。"
        ]
      ]
    },
    "organization": {
      "intro": "用连线呈现层级与汇报关系，窄屏自动排成纵向结构。点击姓名或按 Enter、空格选中节点，点击箭头或按左右键展开与收起。数字代表直接下属数量。",
      "props": [
        [
          "mode",
          "regular | draggable | checkable | organization",
          "默认 regular。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "items",
          "readonly TreeNode[]",
          "节点包含全树唯一的 value、名称 label 和可选的 children、icon、disabled。禁用分支不可展开或进入。"
        ],
        [
          "value / defaultValue",
          "string",
          "当前或初始选中的节点标识。"
        ],
        [
          "onChange",
          "(value: string) => void",
          "选择其他成员或部门时返回该节点标识。"
        ],
        [
          "description",
          "(node: TreeNode) => ReactNode",
          "在名称下显示岗位、职责等补充内容。可通过节点 icon 自定义头像或部门图标。"
        ],
        [
          "expanded / defaultExpanded",
          "readonly string[]",
          "受控展开列表或初始展开列表。省略时默认展开第一层可用分支，传入空数组可全部收起。"
        ],
        [
          "onExpandedChange",
          "(values: string[]) => void",
          "切换展开状态时返回所有展开的节点标识。"
        ],
        [
          "disabled / aria-label",
          "boolean / string",
          "禁用整棵树，或为树设置可访问名称。"
        ]
      ],
      "cases": [
        [
          "StudioOrg",
          "工作室名录",
          "浏览各组成员和岗位，集中展开或收起部门，查看联系方式。"
        ],
        [
          "ShiftOrg",
          "值班调度",
          "切换早晚班，在当班人员中指定联络人。"
        ],
        [
          "CouncilOrg",
          "审批路径",
          "选择申请部门，查看逐级复核路径，沿层级返回上级。"
        ]
      ]
    }
  },
  "Dialog": {
    "dialog": {
      "intro": "弹窗让用户集中处理一个决定。按 Esc 退出，关闭后焦点回到触发按钮。试试表单校验、二次确认和多层操作。",
      "props": [
        [
          "mode",
          "dialog | drawer",
          "默认 dialog。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "open / onOpenChange",
          "boolean / (open: boolean) => void",
          "由外部状态控制显示。收到关闭请求时更新 open，让组件保留到退出动画结束。"
        ],
        [
          "title / description",
          "ReactNode",
          "标题作为无障碍名称，可选描述用于说明操作后果。"
        ],
        [
          "children / footer",
          "ReactNode",
          "正文可独立滚动，确认与取消按钮放在底部。"
        ],
        [
          "closeOnBackdrop",
          "boolean",
          "默认允许点遮罩关闭。重要操作可关闭此行为，保留 Esc 和关闭按钮。"
        ],
        [
          "initialFocus",
          "RefObject<HTMLElement | null>",
          "打开时优先聚焦指定的表单项或安全操作。"
        ],
        [
          "maximizable / fullscreen / onFullscreenChange",
          "boolean / boolean / (full: boolean) => void",
          "启用全屏切换。传入 fullscreen 后由外部控制，退出后恢复原窗口。"
        ],
        [
          "draggable / resizable",
          "boolean",
          "拖动标题栏移动窗口，拖动右下角缩放。全屏时禁用。"
        ],
        [
          "beforeClose",
          "(reason) => boolean | Promise<boolean>",
          "关闭按钮、Esc 或遮罩请求关闭时校验。返回 false 或抛错会保留弹窗。外部设置 open 直接控制状态。"
        ]
      ],
      "cases": [
        [
          "InviteDialog",
          "邀请成员",
          "校验邮箱并分配角色"
        ],
        [
          "ConfirmDialog",
          "移除确认",
          "确认移除连接，再撤销操作"
        ],
        [
          "HistoryDialog",
          "版本历史",
          "对比历史记录，恢复指定版本"
        ],
        [
          "ScheduleMeeting",
          "会议安排",
          "在抽屉中编辑，弹窗中确认"
        ],
        [
          "ReviewWindow",
          "可调窗口与关闭校验",
          "拖动、调整尺寸或全屏编辑。变更未保存时拦截关闭。"
        ]
      ]
    },
    "drawer": {
      "intro": "抽屉从页面边缘展开，适合侧边编辑、筛选和移动端偏好设置。试试取消未保存的修改，或应用设置后查看结果。",
      "props": [
        [
          "mode",
          "dialog | drawer",
          "默认 dialog。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "open / onOpenChange",
          "boolean / (open: boolean) => void",
          "由外部控制展开和收起。需要取消编辑时，用独立的草稿保存临时变更。"
        ],
        [
          "side",
          "right | left | bottom",
          "默认从右侧滑入。侧边适合详情，底部适合少量选项。"
        ],
        [
          "title / description",
          "ReactNode",
          "说明当前操作和对象，关闭后焦点回到原触发按钮。"
        ],
        [
          "children / footer",
          "ReactNode",
          "正文独立滚动，常用操作放在底部。"
        ],
        [
          "initialFocus / closeOnBackdrop",
          "RefObject / boolean",
          "支持指定初始焦点和控制点击遮罩是否关闭。"
        ],
        [
          "actions",
          "readonly SheetAction[]",
          "配合 side=\"bottom\" 显示动作面板。每项提供 label、onSelect、可选 disabled 和 danger。"
        ],
        [
          "beforeClose",
          "(reason) => boolean | Promise<boolean>",
          "选择动作时以 action 请求关闭，校验通过后执行并关闭。"
        ]
      ],
      "cases": [
        [
          "ProfileDrawer",
          "成员资料",
          "从右侧编辑并保存个人资料"
        ],
        [
          "FilterDrawer",
          "资料筛选",
          "从左侧组合条件，更新列表"
        ],
        [
          "SettingsDrawer",
          "阅读设置",
          "从底部调整字号、行距与纸色"
        ],
        [
          "ShareSheet",
          "底部动作面板",
          "切换共享范围，禁用已选项，点遮罩取消。"
        ]
      ]
    }
  },
  "Progress": {
    "line": {
      "intro": "用直线或圆环表示已完成的比例。任务总量未知时省略 value，等数据就绪后再切换到确定进度。",
      "props": [
        [
          "mode",
          "line | circle | dashboard | stacked",
          "默认 line。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value",
          "number",
          "实际完成量，限制在 0 和 max 之间。省略时显示等待动画。"
        ],
        [
          "max",
          "number",
          "总量默认为 100，可使用分钟数或文件数等单位。"
        ],
        [
          "tone",
          "'primary' | 'success' | 'warning' | 'danger'",
          "指定进度颜色，可与状态说明搭配。"
        ],
        [
          "showLabel",
          "boolean",
          "显示或隐藏百分比。"
        ],
        [
          "aria-label",
          "string",
          "为进度指明具体任务名称。"
        ]
      ],
      "cases": [
        [
          "PhotoProgress",
          "批量压缩",
          "暂停、继续或重置模拟任务"
        ],
        [
          "CapacityProgress",
          "席位用量",
          "分配席位，查看接近上限的提醒"
        ]
      ]
    },
    "circle": {
      "intro": "用完整圆环展示任务完成比例，调整数值时平滑更新进度。",
      "props": [
        [
          "mode",
          "line | circle | dashboard | stacked",
          "默认 line。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value",
          "number",
          "实际完成量，限制在 0 和 max 之间。省略时显示等待动画。"
        ],
        [
          "max",
          "number",
          "总量默认为 100，可使用分钟数或文件数等单位。"
        ],
        [
          "tone",
          "'primary' | 'success' | 'warning' | 'danger'",
          "指定进度颜色，可与状态说明搭配。"
        ],
        [
          "showLabel",
          "boolean",
          "显示或隐藏百分比。"
        ],
        [
          "aria-label",
          "string",
          "为进度指明具体任务名称。"
        ]
      ],
      "cases": [
        [
          "ReadingGoal",
          "阅读目标",
          "记录阅读时长，达标后可撤销"
        ],
        [
          "PackingCircleProgress",
          "行李清单",
          "勾选物品，用圆环核对打包进度。"
        ],
        [
          "PracticeCircleProgress",
          "练琴打卡",
          "标记练习日，比较练习天数与本周目标。"
        ]
      ]
    },
    "dashboard": {
      "intro": "用弧形刻度展示当前进度，适合容量、目标和配额。",
      "props": [
        [
          "mode",
          "line | circle | dashboard | stacked",
          "默认 line。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "value",
          "number",
          "实际完成量，限制在 0 和 max 之间。省略时显示等待动画。"
        ],
        [
          "max",
          "number",
          "总量默认为 100，可使用分钟数或文件数等单位。"
        ],
        [
          "tone",
          "'primary' | 'success' | 'warning' | 'danger'",
          "指定进度颜色，可与状态说明搭配。"
        ],
        [
          "showLabel",
          "boolean",
          "显示或隐藏百分比。"
        ],
        [
          "aria-label",
          "string",
          "为进度指明具体任务名称。"
        ]
      ],
      "cases": [
        [
          "TrailDashboardProgress",
          "山径里程",
          "按途经站点更新仪表盘，查看剩余路程。"
        ],
        [
          "BatteryDashboardProgress",
          "电量监测",
          "模拟充放电，断开连接查看未知进度。"
        ]
      ]
    },
    "stacked": {
      "intro": "把同一目标的多项进度排成一条。点击图例或色带筛选，再次点击清除选择。超出目标时保留真实完成率。",
      "props": [
        [
          "mode",
          "line | circle | dashboard | stacked",
          "默认 line。切换模式时请使用对应的值类型与事件。"
        ],
        [
          "segments",
          "readonly ProgressSegment[]",
          "每项使用唯一非空 key、label、非负 value 和可选 color。无效值和负数按零处理。"
        ],
        [
          "max",
          "number",
          "目标总量，省略时以各段和为基准。超出时按实际总量分配宽度。"
        ],
        [
          "selectedKey / onSegmentSelect",
          "string / (key: string) => void",
          "选中某段，传空字符串清空。支持键盘激活图例。"
        ],
        [
          "showLabel",
          "boolean",
          "默认展示总量及百分比。"
        ],
        [
          "aria-label",
          "string",
          "图例组的无障碍名称。"
        ]
      ],
      "cases": [
        [
          "SeatAllocation",
          "会议室配额",
          "切换楼层，选择部门查看预约明细并调整配额。"
        ],
        [
          "StorageBreakdown",
          "空间占用",
          "查看文件类型，清理缓存或撤销，观察剩余空间。"
        ],
        [
          "SprintSplit",
          "迭代分工",
          "选择一组任务，推进到下一阶段，核对任务数。"
        ]
      ]
    }
  }
}
const caseModes = new Map<string, ControlMode>()
const byMode = new Map<ControlMode, Documentation>()
for (const id of Object.keys(variants)) {
  for (const mode of families[id] ?? []) {
    const entry = variants[id][mode.value]
    byMode.set(mode, entry)
    for (const [file] of entry.cases) caseModes.set(id + '/' + file, mode)
  }
}
export function caseMode(id: ControlId, file: string) {
  return caseModes.get(id + '/' + file)
}
export function modeDoc(mode: ControlMode) {
  return byMode.get(mode)!
}
export function resolveControl(id: string): PublicControlId | undefined {
  const root = primaryId(id)
  if (Object.hasOwn(controlDocs, root)) return root as PublicControlId
}
export function isControl(id: string): id is PublicControlId {
  return !!resolveControl(id)
}
export function exampleSource(raw: string) {
  return componentSource(raw)
    .replace(/['"]\.\.\/\.\.\/lib\/pagePlan\.ts['"]/g, "'yuani/page'")
    .replace(/['"]\.\.\/\.\.\/lib\/tabular\.ts['"]/g, "'yuani/tabular'")
    .replace(/['"]\.\.\/\.\.\/demo\/media\.ts['"]/, "'yuani/media'")
}
