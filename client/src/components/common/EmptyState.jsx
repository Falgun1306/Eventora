import { CalendarX2 } from 'lucide-react'

export default function EmptyState({
  icon: Icon = CalendarX2,
  title = 'No events found',
  description = 'Try changing your filters or check back later for new events.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-subtle text-secondary-text">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>

      <h3 className="text-lg font-semibold text-primary-text">{title}</h3>

      {description && (
        <p className="mt-1.5 max-w-md text-sm text-secondary-text">{description}</p>
      )}

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-primary-text transition-colors hover:bg-surface-subtle cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
