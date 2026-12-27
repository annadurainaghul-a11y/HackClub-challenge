import { memo, type ReactNode } from 'react'

type Props<T> = {
  items: readonly T[]
  shown: number
  id: number | string
  draw: (item: T) => ReactNode
  className?: string
}

export function DropGrid<T>({ items, shown, id, draw, className = '' }: Props<T>) {
  return (
    <div className={`grid grid-cols-10 ${className}`}>
      {items.map((item, i) => (
        <Cell key={i} id={id} item={item} filled={i < shown} draw={draw as (item: unknown) => ReactNode} />
      ))}
    </div>
  )
}

type CellProps = { item: unknown; filled: boolean; id: number | string; draw: (item: unknown) => ReactNode }

const Cell = memo(function Cell({ item, filled, id, draw }: CellProps) {
  return (
    <div className="relative aspect-[90/74]">
      {!filled && <span className="absolute inset-[18%] rounded-md bg-line/60" />}
      {filled && (
        <div key={id} className="drop-in absolute inset-0">
          {draw(item)}
        </div>
      )}
    </div>
  )
})
