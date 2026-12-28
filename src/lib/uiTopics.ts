import { primaryId } from './controlFamilies.ts'
import { expansionKeywords, type PublicControlId } from '../studio/controlDocs.ts'

export type UiTopic = { id: PublicControlId | 'ui'; label: string; keywords: string }
export const workspaceChapter = "AI 布局组件 · 工作空间"
export const workspaceTopics = [
  {
    "id": "AiWorkspace",
    "label": "AI 工作空间",
    "keywords": "AI工作台 智能工作空间 分区布局 布局记忆 多栏布局"
  },
  {
    "id": "ChatLayout",
    "label": "对话布局",
    "keywords": "聊天布局 会话布局 聊天工作台 固定发送框"
  },
  {
    "id": "Copilot",
    "label": "AI 侧边助手",
    "keywords": "侧栏助手 侧边助手 副驾驶 浮动助手 嵌入助手"
  },
  {
    "id": "AiCanvas",
    "label": "AI 协作画布",
    "keywords": "协作画布 人机协作画布 选区协作 实时编辑画布"
  },
  {
    "id": "AiDock",
    "label": "AI 停靠栏",
    "keywords": "停靠栏 智能浮窗 助手停靠 吸附位置"
  },
  {
    "id": "CompareLayout",
    "label": "多模型对比布局",
    "keywords": "多模型对比 回答对比布局 分屏对话 同步滚动"
  },
  {
    "id": "AiInspector",
    "label": "AI 检查面板",
    "keywords": "检查面板 属性检查器 上下文检查 记录检查器"
  },
  {
    "id": "AiWelcome",
    "label": "AI 欢迎界面",
    "keywords": "欢迎界面 智能欢迎页 AI欢迎页 快捷任务入口"
  }
] as const
export const assemblyChapter = "AI 组装组件 · 可视化编辑与调试"
export const assemblyTopics = [
  {
    "id": "ComponentTree",
    "label": "组件树",
    "keywords": "页面结构 层级树 节点搜索 复制组件 删除组件"
  },
  {
    "id": "LayoutEditor",
    "label": "布局编辑器",
    "keywords": "分区 网格 拖动排序 区域 布局调整"
  },
  {
    "id": "PropertyPanel",
    "label": "属性面板",
    "keywords": "属性编辑 标题 列顺序 组件模式 跨度"
  },
  {
    "id": "BindingEditor",
    "label": "数据绑定编辑器",
    "keywords": "字段绑定 数据源 绑定配置 取值列 数据预览"
  },
  {
    "id": "EventEditor",
    "label": "事件编辑器",
    "keywords": "事件联动 动作 目标 作用范围 触发器"
  },
  {
    "id": "DataLineage",
    "label": "数据血缘图",
    "keywords": "字段追踪 来源 去向 影响分析 数据流"
  },
  {
    "id": "AssemblyDebugger",
    "label": "组装调试器",
    "keywords": "联动日志 调试 事件回放 故障定位 测试触发"
  },
  {
    "id": "PageNavigator",
    "label": "页面导航器",
    "keywords": "多页管理 页面切换 新增页面 页面排序 重命名"
  },
  {
    "id": "FieldExplorer",
    "label": "数据探查器",
    "keywords": "字段探查 数据探查 分布检索 数据分布 字段画像"
  },
  {
    "id": "TransformEditor",
    "label": "数据转换编辑器",
    "keywords": "数据转换 数据排序 排序截取 视图转换 局部过滤"
  },
  {
    "id": "ConditionEditor",
    "label": "事件条件编辑器",
    "keywords": "事件条件 条件守卫 执行条件 触发门槛"
  },
  {
    "id": "ActionChain",
    "label": "多目标动作编排",
    "keywords": "动作链 事件编排 动作编排 多目标联动 追加动作"
  },
  {
    "id": "StateInspector",
    "label": "运行状态检查器",
    "keywords": "运行状态 状态检查 状态快照 变量检查"
  },
  {
    "id": "BreakpointDebugger",
    "label": "断点调试器",
    "keywords": "断点调试 断点管理 暂停事件 单步放行 跳过联动"
  },
  {
    "id": "ScenarioRunner",
    "label": "联动测试台",
    "keywords": "联动测试 回归测试 场景验证 断言验证"
  },
  {
    "id": "VersionCompare",
    "label": "版本对比器",
    "keywords": "方案对比 版本恢复 配置差异 版本回滚"
  }
] as const
export type AssemblyControl = (typeof assemblyTopics)[number]['id']
export function isAssemblyControl(id: string): id is AssemblyControl {
  return (assemblyTopics as readonly UiTopic[]).some((item) => item.id === id)
}
export const allTopics: { title: string; entries: UiTopic[] }[] = [
  {
    "title": "基础 UI · 通用",
    "entries": [
      {
        "id": "ui",
        "label": "组合与主题",
        "keywords": "基础组件 主题定制 表单 项目设置 theme"
      },
      {
        "id": "Button",
        "label": "按钮",
        "keywords": "操作 提交 禁用"
      },
      {
        "id": "ButtonGroup",
        "label": "按钮组",
        "keywords": "组合按钮 工具栏 成组操作 方向键 连排 纵向"
      },
      {
        "id": "Icon",
        "label": "图标",
        "keywords": "符号 图形 矢量 图标库 检索 旋转 lucide svg"
      },
      {
        "id": "Link",
        "label": "链接",
        "keywords": "超链接 下载 文字 下划线 外链 锚点 跳转 href"
      },
      {
        "id": "Badge",
        "label": "状态标签",
        "keywords": "状态 文字 状态徽标 标记"
      },
      {
        "id": "Tag",
        "label": "标签",
        "keywords": "标签组 交互标签 多选标签 可选标签 可关闭标签 标签筛选 收起 主题 关键词 chip"
      },
      {
        "id": "CountBadge",
        "label": "徽标",
        "keywords": "数字 角标 红点 消息 未读 数量 上限 badge"
      },
      {
        "id": "Avatar",
        "label": "头像",
        "keywords": "头像组 成员 图片 姓名 在线 状态 缩写 AvatarGroup"
      },
      {
        "id": "Card",
        "label": "卡片",
        "keywords": "容器 封面 标题 操作区 加载 骨架 卡片悬浮"
      },
      {
        "id": "Motion",
        "label": "动效",
        "keywords": "动画 动画组件 过渡动画 入场 退场 关键帧 缓动 物理弹簧 手势 错峰 重排 滚动触发 路径动画 共享元素转场 滚动进度联动 数字翻牌 多组件时间轴编排 减少动效 animation transition keyframes stagger FLIP viewport path shared element scroll progress spring physics number flip timeline"
      },
      {
        "id": "Typography",
        "label": "排版",
        "keywords": "文字 标题 段落 省略 展开 截断 复制 高亮 富文本 关键词高亮 原文检索"
      }
    ]
  },
  {
    "title": "AI 通用 UI · 消息与会话",
    "entries": [
      {
        "id": "Conversations",
        "label": "会话列表",
        "keywords": "聊天记录 会话管理 历史会话 对话列表"
      },
      {
        "id": "MessageList",
        "label": "消息列表",
        "keywords": "对话记录 消息流 聊天列表 气泡列表 跟随滚动 历史消息 分支树 版本搜索 未读回复"
      },
      {
        "id": "Bubble",
        "label": "对话气泡",
        "keywords": "消息气泡 流式回答 聊天消息 AI回复 局部重新生成 版本回答"
      },
      {
        "id": "MessageActions",
        "label": "消息操作",
        "keywords": "消息工具栏 消息反馈 回答操作 重新生成 复制回复 点赞 点踩 分享收藏 编辑重发 复制片段"
      },
      {
        "id": "Sources",
        "label": "引用来源",
        "keywords": "资料引用 引用溯源 参考资料 引用列表 摘录范围 稳定编号"
      }
    ]
  },
  {
    "title": "AI 通用 UI · 输入与上下文",
    "entries": [
      {
        "id": "Sender",
        "label": "发送框",
        "keywords": "AI输入框 消息输入框 对话输入框 发送消息"
      },
      {
        "id": "Prompts",
        "label": "提示词",
        "keywords": "提示词推荐 推荐问题 快捷追问 预设指令"
      },
      {
        "id": "PromptTemplate",
        "label": "提示词模板",
        "keywords": "指令模板 提示词编排 变量填充 提示词管理"
      },
      {
        "id": "ModelPicker",
        "label": "模型选择器",
        "keywords": "模型选择 模型切换 模型对比 模型列表"
      },
      {
        "id": "ContextPicker",
        "label": "上下文选择",
        "keywords": "上下文选择器 选择资料 引用上下文 知识范围 资料多选 上下文管理"
      }
    ]
  },
  {
    "title": "AI 通用 UI · 生成与工具",
    "entries": [
      {
        "id": "StreamText",
        "label": "流式文本",
        "keywords": "打字机 流式输出 流式渲染 增量文本 逐字展示 暂停续写"
      },
      {
        "id": "Think",
        "label": "思考摘要",
        "keywords": "思考过程 推理摘要 思考状态 进度摘要 折叠过程"
      },
      {
        "id": "AgentSteps",
        "label": "执行步骤",
        "keywords": "执行轨迹 智能体步骤 任务链 生成过程"
      },
      {
        "id": "ToolCall",
        "label": "工具调用",
        "keywords": "调用确认 工具审批 执行授权 函数调用"
      },
      {
        "id": "TokenUsage",
        "label": "用量统计",
        "keywords": "Token 用量 令牌用量 上下文预算 输入输出 消耗统计 上下文占比"
      }
    ]
  },
  {
    "title": "AI 通用 UI · 智能辅助",
    "entries": [
      {
        "id": "InlineAssistant",
        "label": "行内 AI 助手",
        "keywords": "行内助手 划词助手 选区改写 行内改写"
      },
      {
        "id": "AiSuggestion",
        "label": "智能建议",
        "keywords": "AI补全 智能补全 灰字补全 幽灵文本"
      },
      {
        "id": "Clarification",
        "label": "智能追问",
        "keywords": "需求澄清 追问卡片 补充问题 澄清问题"
      },
      {
        "id": "AiCommand",
        "label": "AI 指令中心",
        "keywords": "智能指令 自然语言命令 AI命令面板 AI指令中心"
      }
    ]
  },
  {
    "title": "AI 通用 UI · 生成与协作",
    "entries": [
      {
        "id": "ChangeSet",
        "label": "变更集",
        "keywords": "批量采纳 变更审阅 修改建议集 变更清单"
      },
      {
        "id": "GenerativeView",
        "label": "生成式视图",
        "keywords": "动态视图 生成式界面 AI动态视图"
      },
      {
        "id": "Artifact",
        "label": "生成物面板",
        "keywords": "生成物 产物面板 成果面板 生成物版本"
      },
      {
        "id": "AgentCursor",
        "label": "智能光标",
        "keywords": "AI光标 智能指针 智能体光标 光标演示"
      }
    ]
  },
  {
    "title": "AI 通用 UI · 智能体协作",
    "entries": [
      {
        "id": "AgentPlan",
        "label": "任务计划",
        "keywords": "智能体计划 任务拆解 计划清单 任务编排"
      },
      {
        "id": "AgentTeam",
        "label": "多智能体协作",
        "keywords": "多智能体 智能体团队 智能体协作 智能体分工"
      },
      {
        "id": "AgentTrace",
        "label": "执行追踪",
        "keywords": "执行追踪 执行跟踪 调用链路 调用追踪 耗时追踪"
      },
      {
        "id": "HumanHandoff",
        "label": "人工接管",
        "keywords": "人工接管 人机交接 转人工 人工介入 交还智能体"
      }
    ]
  },
  {
    "title": "AI 通用 UI · 知识与可信度",
    "entries": [
      {
        "id": "KnowledgeSearch",
        "label": "知识检索",
        "keywords": "知识库检索 知识检索 资料检索 检索结果 知识搜索"
      },
      {
        "id": "Citation",
        "label": "引用定位",
        "keywords": "引用定位 原文定位 引用高亮 证据定位 引文定位"
      },
      {
        "id": "Confidence",
        "label": "置信度",
        "keywords": "置信度 可信度 置信评分 置信分数"
      },
      {
        "id": "RiskCheck",
        "label": "风险检查",
        "keywords": "风险检查 风险检测 风险提示 风险审查 风险识别"
      }
    ]
  },
  {
    "title": "AI 通用 UI · 评测与验收",
    "entries": [
      {
        "id": "EvalSet",
        "label": "评测样本集",
        "keywords": "样本队列 评测集 样本筛选 评测样本"
      },
      {
        "id": "ReferenceAnswer",
        "label": "参考答案",
        "keywords": "标准答案 参考答案对照 比对答案 金标答案"
      },
      {
        "id": "BlindVote",
        "label": "双盲投票",
        "keywords": "盲测投票 盲评投票 双盲评审 盲选投票 匿名对决"
      },
      {
        "id": "EvalRubric",
        "label": "量表评分",
        "keywords": "评分量表 多维评分 加权评分 量规评分 人工打分"
      },
      {
        "id": "ErrorLabels",
        "label": "错误标注",
        "keywords": "错误归因 错误标签 问题标注 失败标注 错因标注"
      },
      {
        "id": "RegressionCompare",
        "label": "回归对比",
        "keywords": "回归分析 回归比较 基线对比 版本回归 分数回归"
      },
      {
        "id": "QualityGate",
        "label": "质量门槛",
        "keywords": "质量门禁 准入门槛 评测门槛 达标筛选 质量阈值"
      },
      {
        "id": "EvalVerdict",
        "label": "验收决策",
        "keywords": "评测验收 人工验收 验收裁决 验收判定 验收审批"
      }
    ]
  },
  {
    "title": "AI 布局组件 · 工作空间",
    "entries": [
      {
        "id": "AiWorkspace",
        "label": "AI 工作空间",
        "keywords": "AI工作台 智能工作空间 分区布局 布局记忆 多栏布局"
      },
      {
        "id": "ChatLayout",
        "label": "对话布局",
        "keywords": "聊天布局 会话布局 聊天工作台 固定发送框"
      },
      {
        "id": "Copilot",
        "label": "AI 侧边助手",
        "keywords": "侧栏助手 侧边助手 副驾驶 浮动助手 嵌入助手"
      },
      {
        "id": "AiCanvas",
        "label": "AI 协作画布",
        "keywords": "协作画布 人机协作画布 选区协作 实时编辑画布"
      },
      {
        "id": "AiDock",
        "label": "AI 停靠栏",
        "keywords": "停靠栏 智能浮窗 助手停靠 吸附位置"
      },
      {
        "id": "CompareLayout",
        "label": "多模型对比布局",
        "keywords": "多模型对比 回答对比布局 分屏对话 同步滚动"
      },
      {
        "id": "AiInspector",
        "label": "AI 检查面板",
        "keywords": "检查面板 属性检查器 上下文检查 记录检查器"
      },
      {
        "id": "AiWelcome",
        "label": "AI 欢迎界面",
        "keywords": "欢迎界面 智能欢迎页 AI欢迎页 快捷任务入口"
      }
    ]
  },
  {
    "title": "AI 组装组件 · 可视化编辑与调试",
    "entries": [
      {
        "id": "ComponentTree",
        "label": "组件树",
        "keywords": "页面结构 层级树 节点搜索 复制组件 删除组件"
      },
      {
        "id": "LayoutEditor",
        "label": "布局编辑器",
        "keywords": "分区 网格 拖动排序 区域 布局调整"
      },
      {
        "id": "PropertyPanel",
        "label": "属性面板",
        "keywords": "属性编辑 标题 列顺序 组件模式 跨度"
      },
      {
        "id": "BindingEditor",
        "label": "数据绑定编辑器",
        "keywords": "字段绑定 数据源 绑定配置 取值列 数据预览"
      },
      {
        "id": "EventEditor",
        "label": "事件编辑器",
        "keywords": "事件联动 动作 目标 作用范围 触发器"
      },
      {
        "id": "DataLineage",
        "label": "数据血缘图",
        "keywords": "字段追踪 来源 去向 影响分析 数据流"
      },
      {
        "id": "AssemblyDebugger",
        "label": "组装调试器",
        "keywords": "联动日志 调试 事件回放 故障定位 测试触发"
      },
      {
        "id": "PageNavigator",
        "label": "页面导航器",
        "keywords": "多页管理 页面切换 新增页面 页面排序 重命名"
      },
      {
        "id": "FieldExplorer",
        "label": "数据探查器",
        "keywords": "字段探查 数据探查 分布检索 数据分布 字段画像"
      },
      {
        "id": "TransformEditor",
        "label": "数据转换编辑器",
        "keywords": "数据转换 数据排序 排序截取 视图转换 局部过滤"
      },
      {
        "id": "ConditionEditor",
        "label": "事件条件编辑器",
        "keywords": "事件条件 条件守卫 执行条件 触发门槛"
      },
      {
        "id": "ActionChain",
        "label": "多目标动作编排",
        "keywords": "动作链 事件编排 动作编排 多目标联动 追加动作"
      },
      {
        "id": "StateInspector",
        "label": "运行状态检查器",
        "keywords": "运行状态 状态检查 状态快照 变量检查"
      },
      {
        "id": "BreakpointDebugger",
        "label": "断点调试器",
        "keywords": "断点调试 断点管理 暂停事件 单步放行 跳过联动"
      },
      {
        "id": "ScenarioRunner",
        "label": "联动测试台",
        "keywords": "联动测试 回归测试 场景验证 断言验证"
      },
      {
        "id": "VersionCompare",
        "label": "版本对比器",
        "keywords": "方案对比 版本恢复 配置差异 版本回滚"
      }
    ]
  },
  {
    "title": "AI 复合组件 · 智能任务",
    "entries": [
      {
        "id": "Assistant",
        "label": "数据问答",
        "keywords": "知识库问答 数据助手 智能问答 资料问答 本地检索 AI助手"
      },
      {
        "id": "AiWriter",
        "label": "智能写作",
        "keywords": "AI写作 智能摘要 文案润色 AI改写 撰写助手"
      },
      {
        "id": "Extraction",
        "label": "结构化提取",
        "keywords": "字段提取 信息抽取 识别填表 智能提取"
      }
    ]
  },
  {
    "title": "基础 UI · 数据处理",
    "entries": [
      {
        "id": "FormulaEditor",
        "label": "公式编辑器",
        "keywords": "公式计算 计算列 表达式 试算 字段函数 计算字段"
      },
      {
        "id": "FieldMapper",
        "label": "字段映射器",
        "keywords": "字段匹配 列映射 字段映射 表头匹配 转换 数据映射"
      },
      {
        "id": "DataQuality",
        "label": "数据质量检查",
        "keywords": "数据质检 数据清洗 质量检查 查重 异常值 批量修复"
      }
    ]
  },
  {
    "title": "复合组件 · 数据处理",
    "entries": [
      {
        "id": "DataImporter",
        "label": "数据导入器",
        "keywords": "批量导入 文件导入 导入表格 Excel导入 数据导入 增量导入"
      },
      {
        "id": "DataExporter",
        "label": "数据导出器",
        "keywords": "导出表格 数据导出 自定义导出 选择列导出 Excel导出 导出数据"
      }
    ]
  },
  {
    "title": "基础 UI · 布局",
    "entries": [
      {
        "id": "Layout",
        "label": "布局容器",
        "keywords": "侧栏 页脚 页头 页面 布局 折叠 sidebar"
      },
      {
        "id": "Flex",
        "label": "弹性布局",
        "keywords": "排列 方向 弹性盒子 对齐 换行 间隙 flexbox"
      },
      {
        "id": "DragLayout",
        "label": "拖拽布局",
        "keywords": "仪表盘 网格 布局 拖动 排列 面板 观察站"
      },
      {
        "id": "Resizable",
        "label": "可调整大小容器",
        "keywords": "调整尺寸 拉伸 缩放 宽高 等比例 resize"
      },
      {
        "id": "Splitter",
        "label": "分割面板",
        "keywords": "分隔 拖动 拖拽 分栏 双栏 可调尺寸 split pane"
      },
      {
        "id": "Scrollbar",
        "label": "滚动条",
        "keywords": "滚动区 滑块 拖动 横向 纵向 双轴 overflow"
      },
      {
        "id": "Divider",
        "label": "分割线",
        "keywords": "分界 分隔线 虚线 边框 水平 垂直"
      },
      {
        "id": "Space",
        "label": "间距",
        "keywords": "布局 留白 对齐 间隔 横向 纵向 换行 flex gap"
      },
      {
        "id": "Grid",
        "label": "栅格布局",
        "keywords": "网格 列数 断点 跨列 栅格 响应式 布局 容器"
      }
    ]
  },
  {
    "title": "基础 UI · 表单",
    "entries": [
      {
        "id": "Form",
        "label": "表单",
        "keywords": "表单校验 字段 数据提交 必填 错误 重置 布局 分步表单 动态表单 嵌套表单 异步校验 FormList FormStep FormWhen"
      },
      {
        "id": "FilterBuilder",
        "label": "条件构建器",
        "keywords": "高级筛选 高级查询 组合筛选 多字段筛选 组合条件 筛选器 条件组 且或嵌套 复杂查询 querybuilder"
      },
      {
        "id": "CronEditor",
        "label": "周期计划编辑器",
        "keywords": "Cron 表达式 定时计划 周期规则 计划任务 任务调度 触发时间 定时规则 定时表达式 cron表达式"
      },
      {
        "id": "InlineEdit",
        "label": "行内编辑",
        "keywords": "内联编辑 就地编辑 点击编辑 快速修改 提交 保存 异步校验 取消"
      },
      {
        "id": "NumberKeyboard",
        "label": "数字键盘",
        "keywords": "小数键盘 金额键盘 整数键盘 数字小键盘 虚拟键盘 软键盘 收款 金额 负数 keypad"
      },
      {
        "id": "Input",
        "label": "输入框",
        "keywords": "表单 文本 校验"
      },
      {
        "id": "InputGroup",
        "label": "输入框组合",
        "keywords": "前缀 后缀 单位 复合输入 拼接 表单 按钮"
      },
      {
        "id": "TagInput",
        "label": "标签输入框",
        "keywords": "输入标签 多值 关键词 回车 逗号 粘贴 去重 tag"
      },
      {
        "id": "MarkdownEditor",
        "label": "Markdown 编辑器",
        "keywords": "双栏 笔记 排版 写作 文档 预览 md"
      },
      {
        "id": "RichTextEditor",
        "label": "富文本编辑器",
        "keywords": "编辑器 文字 格式 加粗 段落 引用 列表 HTML 图文排版 插入表格 图片粘贴 插入链接 查找替换 全屏编辑 字体颜色"
      },
      {
        "id": "CodeEditor",
        "label": "代码编辑器",
        "keywords": "编辑器 源码 语法高亮 行号 javascript html css JSON 缩进 代码分栏 HTML预览"
      },
      {
        "id": "Textarea",
        "label": "文本域",
        "keywords": "表单 输入框 多行文本 计数 限长 自适应 高度"
      },
      {
        "id": "PasswordInput",
        "label": "密码输入框",
        "keywords": "密码 口令 表单 输入框 查看 隐藏 显隐"
      },
      {
        "id": "SearchInput",
        "label": "搜索框",
        "keywords": "搜索 输入框 查询 关键字 筛选 清空 历史"
      },
      {
        "id": "PinInput",
        "label": "验证码输入框",
        "keywords": "验证码 一次性 数字 OTP PIN 密码 粘贴"
      },
      {
        "id": "AutoComplete",
        "label": "自动完成",
        "keywords": "联想 搜索建议 补全 输入框 快捷指令"
      },
      {
        "id": "Mentions",
        "label": "提及输入框",
        "keywords": "提及 @ 人员 话题 标签 评论 多行 textarea"
      },
      {
        "id": "NumberInput",
        "label": "数字输入框",
        "keywords": "计数器 数值 加减 步进器 数字 小数 表单"
      },
      {
        "id": "Select",
        "label": "选择器",
        "keywords": "下拉选项 表单"
      },
      {
        "id": "MultiSelect",
        "label": "多选下拉框",
        "keywords": "选择器 多选 搜索 标签 下拉 多项 筛选"
      },
      {
        "id": "Cascader",
        "label": "级联选择器",
        "keywords": "地区联动 层级 级联菜单 省市区 路径"
      },
      {
        "id": "TreeSelect",
        "label": "树选择器",
        "keywords": "下拉树 树形选择 组织架构 层级 目录 搜索"
      },
      {
        "id": "Transfer",
        "label": "穿梭框",
        "keywords": "双栏列表 左右选择 多选 分配 移入 移出"
      },
      {
        "id": "DatePicker",
        "label": "日期选择器",
        "keywords": "单日 日历 预约 月份 时间 表单 快捷日期 标记 自定义单元格 shortcuts renderCell"
      },
      {
        "id": "DateRangePicker",
        "label": "日期范围选择器",
        "keywords": "日期范围 日期区间 日历 起止时间 跨月 开始日期 结束日期 时间段"
      },
      {
        "id": "DateTimePicker",
        "label": "日期时间选择器",
        "keywords": "日期 时间 时分 定时 预约 日期时间 datetime"
      },
      {
        "id": "TimeRangePicker",
        "label": "时间范围选择器",
        "keywords": "时间范围 时间区间 开始 结束 时间段 跨天 时分 次日 预约"
      },
      {
        "id": "TimePicker",
        "label": "时间选择器",
        "keywords": "时钟 小时 分钟 时分 预约 时间段 表单"
      },
      {
        "id": "Checkbox",
        "label": "复选框",
        "keywords": "多选 勾选 表单 多选卡片"
      },
      {
        "id": "CheckboxGroup",
        "label": "复选框组",
        "keywords": "多选 复选 全选 反选 部分选中 半选 上限 表单"
      },
      {
        "id": "Radio",
        "label": "单选框",
        "keywords": "选项 互斥 表单 单选组 单选卡片"
      },
      {
        "id": "RadioGroup",
        "label": "单选框组",
        "keywords": "互斥 单选 卡片 横排 选项 表单"
      },
      {
        "id": "Segmented",
        "label": "分段控制器",
        "keywords": "选项卡 单选 切换器 按钮组 分段器 视图"
      },
      {
        "id": "Switch",
        "label": "开关",
        "keywords": "启用 停用 切换 状态 表单 只读 开关文字 图标 加载 异步确认 拦截 业务值映射 toggle switch loading beforeChange"
      },
      {
        "id": "Slider",
        "label": "滑块",
        "keywords": "滑动条 拖动 范围 音量 刻度 最小间距 提示 range marks minRange"
      },
      {
        "id": "Rating",
        "label": "评分",
        "keywords": "星级 星星 四分之一 自定义图标 precision 半星 评价 打分 rate 满意度 表情评分 数字量表 NPS"
      },
      {
        "id": "ColorPicker",
        "label": "颜色选择器",
        "keywords": "取色器 调色板 色相 HEX 色值 配色"
      },
      {
        "id": "ImageCropper",
        "label": "图片裁剪",
        "keywords": "头像 封面 缩放 拖动 取景 导出 图片"
      },
      {
        "id": "SignaturePad",
        "label": "签名板",
        "keywords": "手写 画布 落款 绘图 涂鸦 笔迹 签字"
      },
      {
        "id": "Upload",
        "label": "文件上传",
        "keywords": "附件 拖放 文件选择 拖拽 上传 上传文件 上传队列 图片"
      }
    ]
  },
  {
    "title": "基础 UI · 导航",
    "entries": [
      {
        "id": "PageHeader",
        "label": "页头",
        "keywords": "页面头部 页面标题 标题栏 返回 操作区 顶栏 pageheader"
      },
      {
        "id": "CommandPalette",
        "label": "命令面板",
        "keywords": "命令菜单 快捷搜索 全局搜索 命令搜索 快捷键 键盘 导航 palette"
      },
      {
        "id": "Affix",
        "label": "固钉",
        "keywords": "吸顶 吸底 固定 置顶 粘性定位 滚动 sticky"
      },
      {
        "id": "FloatButton",
        "label": "悬浮按钮",
        "keywords": "快捷操作 浮动 动作菜单 固定 位置 FAB"
      },
      {
        "id": "NavigationMenu",
        "label": "导航菜单",
        "keywords": "菜单 分组 侧栏 横向 竖向 导航栏 menu"
      },
      {
        "id": "Breadcrumb",
        "label": "面包屑",
        "keywords": "路径 层级 导航 返回上级 同级菜单 路径折叠 breadcrumb siblings"
      },
      {
        "id": "Anchor",
        "label": "锚点",
        "keywords": "页内 导航 章节 目录 滚动定位 跟随"
      },
      {
        "id": "BackTop",
        "label": "回到顶部",
        "keywords": "滚动按钮 进度环 返回页首 置顶 backtop"
      },
      {
        "id": "ContextMenu",
        "label": "右键菜单",
        "keywords": "上下文 菜单 右击 长按 快捷操作"
      },
      {
        "id": "Dropdown",
        "label": "下拉菜单",
        "keywords": "操作菜单 更多 排序 命令 menu dropdown"
      },
      {
        "id": "Pagination",
        "label": "分页",
        "keywords": "页码 翻页 页数 分页器 pager"
      },
      {
        "id": "Tabs",
        "label": "标签页",
        "keywords": "选项卡 页签 分段 导航 标签栏 tabs 懒加载 切换校验 关闭前检查 手动激活 销毁面板"
      },
      {
        "id": "Steps",
        "label": "步骤条",
        "keywords": "步骤 流程 导航 向导 进度 播客 工作室 导出"
      }
    ]
  },
  {
    "title": "组合组件 · 数据分析",
    "entries": [
      {
        "id": "DataExplorer",
        "label": "数据分析",
        "keywords": "导入表格 图表联动 联动图表 本地分析 汇总统计 导入数据 导入CSV 导入TSV 导入JSON 分析CSV 分析TSV 分析JSON parseDataset DataViewConfig"
      }
    ]
  },
  {
    "title": "基础 UI · 进阶图表",
    "entries": [
      {
        "id": "LiquidFillChart",
        "label": "水球图",
        "keywords": "液面 进度 容量 Liquid WaterBall 水波"
      },
      {
        "id": "BulletChart",
        "label": "子弹图",
        "keywords": "目标 区间 达成 条形 bullet"
      },
      {
        "id": "ChordChart",
        "label": "弦图",
        "keywords": "流向 连接 关系 网络 chord"
      },
      {
        "id": "StreamChart",
        "label": "河流图",
        "keywords": "时序 堆叠 streamgraph river"
      },
      {
        "id": "ViolinChart",
        "label": "小提琴图",
        "keywords": "分布 核密度 样本 KDE violinplot"
      },
      {
        "id": "PolarChart",
        "label": "极坐标图",
        "keywords": "角度 径向 方向 polar"
      },
      {
        "id": "CalendarHeatmap",
        "label": "日历热力图",
        "keywords": "日期 月历 热力 calendarheatmap"
      },
      {
        "id": "Bar3DChart",
        "label": "3D 柱状图",
        "keywords": "三维 旋转 柱形 Bar3D 3DBarChart 3D柱状图 三维柱状图 三维柱形图"
      }
    ]
  },
  {
    "title": "基础 UI · 分布与地理",
    "entries": [
      {
        "id": "BubbleChart",
        "label": "气泡图",
        "keywords": "气泡 面积 大小 散点 多维 bubble"
      },
      {
        "id": "Histogram",
        "label": "直方图",
        "keywords": "频数 分布 分箱 密度 柱形直方图 HistogramChart"
      },
      {
        "id": "RoseChart",
        "label": "玫瑰图",
        "keywords": "南丁格尔 玫瑰 极坐标 风向"
      },
      {
        "id": "DualAxisChart",
        "label": "双轴图",
        "keywords": "左右轴 柱线混合 双Y轴 组合图"
      },
      {
        "id": "ParallelCoordinates",
        "label": "平行坐标图",
        "keywords": "多维变量 平行坐标 ParallelCoordinatesChart"
      },
      {
        "id": "WordCloudChart",
        "label": "词云图",
        "keywords": "词频 标签云 文本 权重"
      },
      {
        "id": "MapChart",
        "label": "地图",
        "keywords": "地理 省市 分区 GeoJSON 经纬度"
      },
      {
        "id": "FlyLineChart",
        "label": "飞线图",
        "keywords": "流向 迁徙 航线 飞行轨迹 地理"
      }
    ]
  },
  {
    "title": "基础 UI · 专题图表",
    "entries": [
      {
        "id": "HeatmapChart",
        "label": "热力图",
        "keywords": "矩阵 时段 色阶 热度 热图 缺失"
      },
      {
        "id": "TreemapChart",
        "label": "树形图",
        "keywords": "矩形树图 层级 占比 面积 下钻"
      },
      {
        "id": "SunburstChart",
        "label": "旭日图",
        "keywords": "多层环形图 层级 下钻 分布"
      },
      {
        "id": "SankeyChart",
        "label": "桑基图",
        "keywords": "流量 去向 转化 分配 流向"
      },
      {
        "id": "GraphChart",
        "label": "关系图",
        "keywords": "网络图 拓扑 连线 关联 节点"
      },
      {
        "id": "BoxPlotChart",
        "label": "箱线图",
        "keywords": "箱须图 样本分布 离群值 四分位数"
      },
      {
        "id": "CandlestickChart",
        "label": "K线图",
        "keywords": "蜡烛图 K 线 均线 成交量 OHLC"
      },
      {
        "id": "WaterfallChart",
        "label": "瀑布图",
        "keywords": "增减 累计 桥接图 小计"
      }
    ]
  },
  {
    "title": "基础 UI · 图表",
    "entries": [
      {
        "id": "LineChart",
        "label": "折线图",
        "keywords": "趋势 折线 比较 时间序列 曲线"
      },
      {
        "id": "BarChart",
        "label": "柱状图",
        "keywords": "柱形图 堆叠 分组 对比 横向 条形图 百分比 归一化 正负值"
      },
      {
        "id": "PieChart",
        "label": "饼图",
        "keywords": "圆环 占比 比例 饼状图 donut"
      },
      {
        "id": "AreaChart",
        "label": "面积图",
        "keywords": "堆积 面积 区域 趋势"
      },
      {
        "id": "ScatterChart",
        "label": "散点图",
        "keywords": "散点 相关性 气泡图 分布 趋势线"
      },
      {
        "id": "RadarChart",
        "label": "雷达图",
        "keywords": "多维 能力 六边形 蜘蛛网"
      },
      {
        "id": "FunnelChart",
        "label": "漏斗图",
        "keywords": "漏斗 流程 转化率 留存"
      },
      {
        "id": "GaugeChart",
        "label": "仪表盘",
        "keywords": "指针 读数 刻度 速度 目标 表盘 仪表图"
      }
    ]
  },
  {
    "title": "基础 UI · 规划与绘图",
    "entries": [
      {
        "id": "Kanban",
        "label": "看板",
        "keywords": "卡片 任务 分组 跨列 拖动 协作"
      },
      {
        "id": "GanttChart",
        "label": "甘特图",
        "keywords": "日程 排期 任务 时间 工期 日期 进度"
      },
      {
        "id": "Flowchart",
        "label": "流程图",
        "keywords": "工作流 节点 连线 画布 workflow flow"
      },
      {
        "id": "MindMap",
        "label": "思维导图",
        "keywords": "脑图 分支 主题 画布 笔记 思维"
      }
    ]
  },
  {
    "title": "基础 UI · 数据展示",
    "entries": [
      {
        "id": "TextDiff",
        "label": "文案对比",
        "keywords": "文本差异 修订对比 版本审校 文案审校 采纳修改"
      },
      {
        "id": "List",
        "label": "列表",
        "keywords": "清单 列表 数据 条目 动画 空态 分组列表 索引列表"
      },
      {
        "id": "SortableList",
        "label": "拖拽排序",
        "keywords": "拖动 顺序 重排 移动 拖放 上移 下移 排序"
      },
      {
        "id": "VirtualList",
        "label": "虚拟列表",
        "keywords": "长列表 虚拟滚动 可视窗口 海量数据 按需渲染 性能"
      },
      {
        "id": "InfiniteScroll",
        "label": "无限滚动",
        "keywords": "触底加载 加载更多 分批 滚动翻页 自动加载 失败重试"
      },
      {
        "id": "Statistic",
        "label": "统计数值",
        "keywords": "数值 数字 动画 指标 计数 精度 千分位 评分分布"
      },
      {
        "id": "QRCode",
        "label": "二维码",
        "keywords": "生成 扫码 分享 下载 过期 纠错 QR code"
      },
      {
        "id": "Watermark",
        "label": "水印",
        "keywords": "防误传 样张 标记 文字 覆盖 平铺 透明度"
      },
      {
        "id": "Table",
        "label": "表格",
        "keywords": "数据表 列 行 排序 筛选 全选 选择 固定表头 固定列 合计 合并单元格 多级表头 列宽调整 批量操作 动态固定 单行展开 服务端筛选"
      },
      {
        "id": "VirtualTable",
        "label": "虚拟表格",
        "keywords": "表格 虚拟化 大数据 万行 排序 定位 滚动"
      },
      {
        "id": "TreeTable",
        "label": "树形表格",
        "keywords": "父子 节点 折叠 层级 行 展开 排序"
      },
      {
        "id": "EditableTable",
        "label": "可编辑表格",
        "keywords": "单元格 表格内编辑 修改 保存 表格 校验"
      },
      {
        "id": "Masonry",
        "label": "瀑布流",
        "keywords": "卡片布局 画廊 分栏 不等高 图库 拼贴"
      },
      {
        "id": "Calendar",
        "label": "日历",
        "keywords": "月历 日期 时间 安排 预约 日程 标记"
      },
      {
        "id": "Descriptions",
        "label": "描述列表",
        "keywords": "详情 键值对 字段 布局 描述信息 多列 列表 dl"
      },
      {
        "id": "Countdown",
        "label": "倒计时",
        "keywords": "数字 时间 计时器 秒 定时 暂停 到期"
      },
      {
        "id": "DraggableTree",
        "label": "可拖拽树",
        "keywords": "树形 层级 文件夹 拖动 排序 移动 拖放 目录"
      },
      {
        "id": "Tree",
        "label": "树形控件",
        "keywords": "目录树 层级 展开 折叠 树形结构 文件夹"
      },
      {
        "id": "Collapse",
        "label": "折叠面板",
        "keywords": "折叠框 展开 收起 手风琴 accordion 问答 分区 懒渲染 保留草稿"
      },
      {
        "id": "EventTimeline",
        "label": "时间轴",
        "keywords": "时间线 历史 动态 记录 事件 进度 timeline"
      },
      {
        "id": "Carousel",
        "label": "轮播图",
        "keywords": "走马灯 图片 幻灯片 自动播放 滑动 画册 纵向轮播 自定义指示器 carousel indicator"
      },
      {
        "id": "AudioPlayer",
        "label": "音频播放器",
        "keywords": "音乐 声音 音频 媒体 进度 播放 倍速 MP3"
      },
      {
        "id": "VideoPlayer",
        "label": "视频播放器",
        "keywords": "视频 媒体 全屏 播放 电影 字幕 放映 配乐 WebM"
      },
      {
        "id": "JsonViewer",
        "label": "JSON 查看器",
        "keywords": "JSON查看 JSON预览 对象查看器 结构化数据 树状数据 路径 复制 搜索 展开"
      },
      {
        "id": "DiffViewer",
        "label": "差异对比",
        "keywords": "文本对比 代码对比 版本对比 差异查看器 增删 行内 并排 diff"
      },
      {
        "id": "ImageCompare",
        "label": "图片对比",
        "keywords": "图像对比 照片对比 前后对比 图片比较 滑动对比 比较滑块 before after"
      },
      {
        "id": "FilePreview",
        "label": "文件预览",
        "keywords": "文档 附件 文本 缩放 查看器 PDF CSV Markdown JSON"
      },
      {
        "id": "ImagePreview",
        "label": "图片预览",
        "keywords": "图片查看器 大图 灯箱 旋转 放大 缩放 相册"
      }
    ]
  },
  {
    "title": "基础 UI · 反馈",
    "entries": [
      {
        "id": "Tour",
        "label": "漫游式引导",
        "keywords": "新手指引 引导 漫游 聚光灯 分步 教程 蒙层 onboarding"
      },
      {
        "id": "Dialog",
        "label": "弹窗",
        "keywords": "弹框 模态框 对话框 modal 确认"
      },
      {
        "id": "Drawer",
        "label": "抽屉",
        "keywords": "侧滑 面板 详情 侧栏 底部 sheet"
      },
      {
        "id": "Popconfirm",
        "label": "气泡确认",
        "keywords": "二次确认 气泡 弹出确认 删除 移除 popover"
      },
      {
        "id": "Tooltip",
        "label": "文字提示",
        "keywords": "工具提示 悬浮提示 气泡 提示框 hover 跟随指针 受控显隐 延迟关闭 followCursor"
      },
      {
        "id": "Popover",
        "label": "气泡卡片",
        "keywords": "浮层 弹出 提示 卡片 悬停 点击 操作 表单"
      },
      {
        "id": "Alert",
        "label": "警告提示",
        "keywords": "提示条 状态 提醒 成功 警示 错误 关闭"
      },
      {
        "id": "Toast",
        "label": "消息提示",
        "keywords": "消息通知 message 反馈 轻提示 撤销 成功 失败"
      },
      {
        "id": "Notification",
        "label": "通知提醒",
        "keywords": "提醒 通知 消息 堆叠 浮层 反馈 notification"
      },
      {
        "id": "Progress",
        "label": "进度条",
        "keywords": "圆形进度 直线 百分比 加载 环形 进度圈 容量"
      },
      {
        "id": "Skeleton",
        "label": "骨架屏",
        "keywords": "占位 加载 动画 扫光 图片 骨架 加载中"
      },
      {
        "id": "Spinner",
        "label": "加载动画",
        "keywords": "加载中 等待 旋转 加载指示器 转圈 延迟 loading"
      },
      {
        "id": "Empty",
        "label": "空状态",
        "keywords": "空白 暂无数据 空页面 缺省 无结果 插画 empty"
      },
      {
        "id": "Result",
        "label": "结果页",
        "keywords": "反馈 成功 失败 异常 权限 警告 403 404 500 观星卡"
      }
    ]
  }
]
export const uiTopics = allTopics.map(({ title, entries }) => ({
  title,
  entries: entries.filter((item) => primaryId(item.id) === item.id).map((item) => {
    const words = expansionKeywords(item.id)
    return words ? { ...item, keywords: item.keywords + ' ' + words } : item
  }),
}))
