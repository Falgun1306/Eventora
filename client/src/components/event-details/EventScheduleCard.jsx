export default function EventScheduleCard({ schedule = [] }) {
  if (!schedule || schedule.length === 0) return null

  return (
    <div className="rounded-xl border border-border bg-surface p-6 shadow-xs">
      <h2 className="text-lg font-bold text-primary-text">Schedule &amp; agenda</h2>

      <ol className="mt-4 divide-y divide-border">
        {schedule.map((item) => (
          <li key={item.id} className="flex gap-4 py-3.5 first:pt-1 last:pb-0">
            <span className="w-24 shrink-0 font-mono text-xs font-medium text-secondary-text pt-0.5">
              {item.startTime} - {item.endTime}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-primary-text">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-secondary-text">
                  {item.description}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
