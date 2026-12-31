import { AlertCircle, RefreshCw } from 'lucide-react'

export default function ErrorState({
  title = 'Unable to load events',
  message = 'Something went wrong while fetching events. Please try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-4 rounded-xl border border-error/20 bg-error-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-error" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-semibold text-on-error-subtle">{title}</h3>
          <p className="mt-0.5 text-sm text-on-error-subtle/85">{message}</p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-error px-4 py-2 text-sm font-medium text-on-error transition-opacity hover:opacity-90 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  )
}
