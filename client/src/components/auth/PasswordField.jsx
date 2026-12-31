import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import FormField from './FormField.jsx'

export default function PasswordField({
  id = 'password',
  name = 'password',
  label = 'Password',
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  required = true,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <FormField
      id={id}
      name={name}
      label={label}
      type={showPassword ? 'text' : 'password'}
      placeholder={placeholder}
      autoComplete={autoComplete}
      required={required}
      icon={Lock}
      rightElement={
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-secondary-text transition-colors hover:bg-surface-subtle hover:text-primary-text cursor-pointer"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      }
      {...props}
    />
  )
}
