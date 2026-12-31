import { ChevronLeft, ChevronRight } from 'lucide-react'

function buildPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const items = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) {
    items.push('ellipsis-start')
  }

  for (let i = start; i <= end; i += 1) {
    items.push(i)
  }

  if (end < totalPages - 1) {
    items.push('ellipsis-end')
  }

  items.push(totalPages)
  return items
}

export default function Pagination({ page = 1, totalPages = 1, onPageChange }) {
  if (totalPages <= 1) {
    return null
  }

  const items = buildPageItems(page, totalPages)

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-1.5 pt-4"
    >
      <button
        type="button"
        onClick={() => onPageChange?.(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-primary-text transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Previous</span>
      </button>

      {items.map((item) => {
        if (typeof item !== 'number') {
          return (
            <span
              key={item}
              aria-hidden="true"
              className="px-2 text-sm text-secondary-text"
            >
              …
            </span>
          )
        }

        const isActive = item === page
        return (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange?.(item)}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition-colors cursor-pointer ${
              isActive
                ? 'bg-primary text-on-primary'
                : 'border border-border bg-surface text-primary-text hover:bg-surface-subtle'
            }`}
          >
            {item}
          </button>
        )
      })}

      <button
        type="button"
        onClick={() => onPageChange?.(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-primary-text transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
