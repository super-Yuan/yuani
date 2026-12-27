// CSS pixels. Keep these values aligned with responsive.css (tested at every boundary).
export const breakpoints = Object.freeze({
  xs: 0,
  sm: 576,
  md: 768,
  lg: 1024,
  xl: 1280,
  xxl: 1536,
  xxxl: 1920,
})
export const containerBreakpoints = Object.freeze({ compact: 0, small: 400, medium: 640, large: 960 })
export const previewWidths = Object.freeze({ desktop: 1440, tablet: 768, phone: 390 })
export type PreviewDevice = keyof typeof previewWidths
export type Breakpoint = keyof typeof breakpoints
export type ContainerSize = keyof typeof containerBreakpoints

function matchSize<T extends string>(width: number, sizes: Record<T, number>, initial: T) {
  if (!Number.isFinite(width) || width < 0) throw new RangeError('宽度应为非负的有限数值')
  let match = initial
  for (const name in sizes) if (width >= sizes[name] && sizes[name] > sizes[match]) match = name
  return match
}
export function breakpointFor(width: number): Breakpoint {
  return matchSize(width, breakpoints, 'xs')
}
export function containerSizeFor(width: number): ContainerSize {
  return matchSize(width, containerBreakpoints, 'compact')
}

// A full row is reserved for multi-pane editors, wide datasets and workflows.
// Keep plan v1 portable. The runtime resolves the actual columns from the host.
const fullRow = new Set([
  'DataExplorer',
  'Table',
  'TreeTable',
  'VirtualTable',
  'EditableTable',
  'FilterBuilder',
  'Kanban',
  'GanttChart',
  'MindMap',
  'Flowchart',
  'DragLayout',
  'Layout',
  'InlineAssistant',
  'AiCommand',
  'ChangeSet',
  'GenerativeView',
  'Artifact',
  'AgentCursor',
  'AiWorkspace',
  'ChatLayout',
  'Copilot',
  'AiCanvas',
  'AiDock',
  'CompareLayout',
  'AiInspector',
  'AiWelcome',
  'ComponentTree',
  'LayoutEditor',
  'PropertyPanel',
  'BindingEditor',
  'EventEditor',
  'DataLineage',
  'AssemblyDebugger',
  'PageNavigator',
  'FieldExplorer',
  'TransformEditor',
  'ConditionEditor',
  'ActionChain',
  'StateInspector',
  'BreakpointDebugger',
  'ScenarioRunner',
  'VersionCompare',
  'AiWriter',
  'Extraction',
  'Assistant',
  'MarkdownEditor',
  'DiffViewer',
  'ImageCompare',
  'FilePreview',
  'Calendar',
])
export function componentSpan(idOrPath: string): 'auto' | 'full' {
  return fullRow.has(idOrPath.split('/', 1)[0]) ? 'full' : 'auto'
}
export const responsiveLayout = Object.freeze({
  breakpoints,
  containerBreakpoints,
  previewWidths,
  columns: 2,
  pairingFrom: containerBreakpoints.large,
})
