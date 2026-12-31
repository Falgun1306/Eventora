export default function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface animate-pulse"
    >
      <div className="aspect-[16/10] w-full bg-surface-subtle" />

      <div className="flex flex-1 flex-col p-4">
        <div className="h-5 w-20 rounded-full bg-surface-subtle" />

        <div className="mt-3 space-y-2">
          <div className="h-4 w-full rounded bg-surface-subtle" />
          <div className="h-4 w-3/4 rounded bg-surface-subtle" />
        </div>

        <div className="mt-3 space-y-2">
          <div className="h-3.5 w-2/3 rounded bg-surface-subtle" />
          <div className="h-3.5 w-1/2 rounded bg-surface-subtle" />
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
          <div className="h-5 w-16 rounded bg-surface-subtle" />
          <div className="h-4 w-20 rounded bg-surface-subtle" />
        </div>
      </div>
    </div>
  )
}
