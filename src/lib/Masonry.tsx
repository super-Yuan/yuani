import { Children, isValidElement, useLayoutEffect, useState, type ComponentPropsWithRef } from 'react'
import { useFlow } from './Layout.tsx'

export type MasonryProps = ComponentPropsWithRef<'div'> & {
  /** Equal-width tracks, or omit to derive a count from minColumnWidth. */
  columns?: number
  minColumnWidth?: number
  gap?: number
  animated?: boolean
}

type Tile = { top: number; left: number }
type Placement = { height: number; tiles: Tile[] }

export function Masonry({
  columns,
  minColumnWidth = 156,
  gap = 12,
  animated = true,
  children,
  className,
  ...props
}: MasonryProps) {
  const [placement, place] = useState<Placement>()
  const inner = useFlow(animated && !!placement)
  const tiles = Children.toArray(children)
  const spacing = Number.isFinite(gap) ? Math.max(0, gap) : 12
  const min = Number.isFinite(minColumnWidth) && minColumnWidth > 0 ? minColumnWidth : 156
  useLayoutEffect(() => {
    const root = inner.current!
    const nodes = Array.from(root.children) as HTMLElement[]
    function arrange() {
      const available = root.clientWidth
      if (!available) return
      const auto = Math.floor((available + spacing) / (min + spacing))
      const count = Math.max(
        1,
        Math.min(
          24,
          Math.floor((available + spacing) / (1 + spacing)),
          Math.floor(columns && columns > 0 && Number.isFinite(columns) ? columns : auto),
        ),
      )
      const width = Math.max(1, (available - spacing * (count - 1)) / count)
      // Apply the column width before reading heights so wrapped text and loaded images
      // are measured in their final column, even while a previous move is animating.
      root.style.setProperty('--yuani-tile-width', width + 'px')
      root.dataset.ready = 'true'
      const heights = Array<number>(count).fill(0)
      const next = nodes.map((node) => {
        const top = Math.min(...heights)
        const col = heights.indexOf(top)
        heights[col] += node.offsetHeight + spacing
        return { top, left: col * (width + spacing) }
      })
      const height = Math.max(0, ...heights.map((h) => h - spacing))
      place((old) =>
        old &&
        height === old.height &&
        next.length === old.tiles.length &&
        next.every((tile, i) => tile.top === old.tiles[i].top && tile.left === old.tiles[i].left)
          ? old
          : { height, tiles: next },
      )
    }
    arrange()
    if (typeof ResizeObserver !== 'function') return
    const observer = new ResizeObserver(arrange)
    observer.observe(root)
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [children, columns, min, spacing])
  return (
    <div {...props} className={['yuani-masonry', className].filter(Boolean).join(' ')}>
      <div
        className="yuani-masonry-track"
        ref={inner}
        role="list"
        data-animated={animated || undefined}
        style={{
          height: placement?.height,
          gap: spacing,
          gridTemplateColumns:
            columns && Number.isFinite(columns) && columns > 0
              ? 'repeat(' + Math.min(24, Math.max(1, Math.floor(columns))) + ', minmax(0,1fr))'
              : 'repeat(auto-fit,minmax(min(100%,' + min + 'px),1fr))',
        }}
      >
        {tiles.map((node, i) => (
          <div
            key={isValidElement(node) ? node.key : i}
            role="listitem"
            style={{ top: placement?.tiles[i]?.top ?? 0, insetInlineStart: placement?.tiles[i]?.left ?? 0 }}
          >
            {node}
          </div>
        ))}
      </div>
    </div>
  )
}
