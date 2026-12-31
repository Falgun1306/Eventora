import { Calendar, Flame, Globe, Sparkles } from 'lucide-react'

export default function HeroSection({
  onQuickAction,
  isOnlineActive = false,
}) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-linear-to-br from-primary-subtle/80 via-surface to-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-primary-border/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-primary-text sm:text-5xl sm:leading-tight">
            Find concerts, meetups, and experiences around you
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base text-secondary-text sm:text-lg">
            Explore curated in-person and online events happening this week, book tickets effortlessly, and never miss what matters.
          </p>

          {/* Quick actions */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-xs font-medium">
            <button
              type="button"
              onClick={() => onQuickAction?.('trending')}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-secondary-text transition-colors hover:border-primary-border hover:text-primary cursor-pointer"
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              Trending now
            </button>
            <button
              type="button"
              onClick={() => onQuickAction?.('upcoming')}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-secondary-text transition-colors hover:border-primary-border hover:text-primary cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Coming up soon
            </button>
            <button
              type="button"
              onClick={() => onQuickAction?.('online')}
              aria-pressed={isOnlineActive}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 transition-colors cursor-pointer ${
                isOnlineActive
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-border bg-surface text-secondary-text hover:border-primary-border hover:text-primary'
              }`}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              Online events
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
