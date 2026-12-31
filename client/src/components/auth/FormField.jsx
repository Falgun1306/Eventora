export default function FormField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  hint,
  icon: Icon,
  rightElement,
  autoComplete,
  disabled = false,
  required = false,
}) {
  const fieldId = id || name
  const messageId = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined

  return (
    <div>
      {label && (
        <label
          htmlFor={fieldId}
          className="mb-1.5 block text-sm font-medium text-primary-text"
        >
          {label}
          {!required && (
            <span className="ml-1.5 text-xs font-normal text-secondary-text">
              (optional)
            </span>
          )}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-secondary-text"
            aria-hidden="true"
          />
        )}

        <input
          id={fieldId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={messageId}
          className={`w-full rounded-lg border bg-surface py-2.5 text-sm text-primary-text placeholder:text-secondary-text transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-70 ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${rightElement ? 'pr-11' : 'pr-3.5'} ${
            error
              ? 'border-error focus:border-error focus:ring-error/20'
              : 'border-border focus:border-primary focus:ring-primary/20'
          }`}
        />

        {rightElement && (
          <div className="absolute top-1/2 right-2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>

      {error ? (
        <p id={messageId} role="alert" className="mt-1.5 text-xs font-medium text-error">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-xs text-secondary-text">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
