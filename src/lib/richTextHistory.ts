// Browser ranges are live. Store child paths so replacing the DOM for undo
// or redo doesn't leave a caret pointing into a detached subtree.
type Point = { path: number[]; offset: number }
type Snapshot = { html: string; start?: Point; end?: Point }
function position(root: HTMLElement, node: Node, offset: number): Point | undefined {
  const path: number[] = []
  while (node !== root) {
    const parent = node.parentNode
    if (!parent) return
    path.unshift(Array.prototype.indexOf.call(parent.childNodes, node))
    node = parent
  }
  return { path, offset }
}
function locate(root: HTMLElement, point?: Point): [Node, number] {
  let node: Node = root
  if (!point) return [root, root.childNodes.length]
  for (const index of point.path) {
    if (!node.childNodes[index]) break
    node = node.childNodes[index]
  }
  return [
    node,
    Math.min(point.offset, node.nodeType === 3 ? (node.textContent?.length ?? 0) : node.childNodes.length),
  ]
}
export class RichHistory {
  private items: Snapshot[]
  private index = 0
  private typing = ''
  private at = 0
  private size: number
  constructor(html: string) {
    this.items = [{ html }]
    this.size = html.length
  }
  get canUndo() {
    return this.index > 0
  }
  get canRedo() {
    return this.index < this.items.length - 1
  }
  remember(root: HTMLElement, range: Range) {
    const current = this.items[this.index]
    current.start = position(root, range.startContainer, range.startOffset)
    current.end = position(root, range.endContainer, range.endOffset)
  }
  separate() {
    this.typing = ''
  }
  push(html: string, type: string) {
    const now = Date.now()
    const same =
      this.typing === type &&
      (type === 'source' ||
        (/^(insertText|deleteContentBackward|deleteContentForward)$/.test(type) && now - this.at < 700))
    this.typing = type
    this.at = now
    if (same && this.canUndo) this.index--
    for (const item of this.items.splice(this.index + 1)) this.size -= item.html.length
    this.items.push({ html })
    this.index++
    this.size += html.length
    // Keep a previous state even for a large document containing images.
    while (this.items.length > 2 && (this.items.length > 81 || this.size > 12 * 1024 * 1024)) {
      this.size -= this.items.shift()!.html.length
      this.index--
    }
  }
  restore(root: HTMLElement, delta: -1 | 0 | 1) {
    this.separate()
    this.index = Math.max(0, Math.min(this.items.length - 1, this.index + delta))
    const item = this.items[this.index]
    root.innerHTML = item.html
    const range = root.ownerDocument.createRange()
    range.setStart(...locate(root, item.start))
    range.setEnd(...locate(root, item.end))
    return { range, html: item.html }
  }
}
