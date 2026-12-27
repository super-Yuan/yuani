import type { ReactNode } from 'react'
import { UsersRound } from 'lucide-react'
import { Avatar } from './Avatar.tsx'
import { TreeSurface, type TreeNode, type TreeProps } from './Tree.tsx'

export type OrgTreeProps = TreeProps & {
  description?: (node: TreeNode) => ReactNode
}

export function OrgTree({
  items,
  description,
  defaultExpanded,
  className,
  id,
  style,
  'aria-label': label = '组织架构',
  ...props
}: OrgTreeProps) {
  return (
    <div className={['yuani-org-tree', className].filter(Boolean).join(' ')} id={id} style={style}>
      {items.length ? (
        <TreeSurface
          {...props}
          aria-label={label}
          items={items}
          defaultExpanded={
            defaultExpanded ??
            items.filter((node) => node.children?.length && !node.disabled).map((node) => node.value)
          }
          renderLabel={(node) => {
            const count = node.children?.length ?? 0
            const subtitle = description?.(node)
            return (
              <>
                <span className="yuani-org-face" aria-hidden>
                  {node.icon ??
                    (count ? (
                      <UsersRound size={17} />
                    ) : (
                      <Avatar name={node.label} size={30} tone="neutral" />
                    ))}
                </span>
                <span className="yuani-org-details">
                  <strong>{node.label}</strong>
                  {subtitle != null && <small>{subtitle}</small>}
                </span>
                {count > 0 && (
                  <span className="yuani-org-count" aria-hidden>
                    {count}
                  </span>
                )}
              </>
            )
          }}
        />
      ) : (
        <span className="yuani-branch-empty" role="status">
          暂无组织成员
        </span>
      )}
    </div>
  )
}
