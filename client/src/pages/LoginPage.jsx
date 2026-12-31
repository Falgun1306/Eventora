import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, Loader2, User } from 'lucide-react'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import FormField from '../components/auth/FormField.jsx'
import PasswordField from '../components/auth/PasswordField.jsx'
import { useAuth } from '../hooks/useAuth.jsx'
import {
  buildLoginPayload,
  mapApiValidationErrors,
  validateLoginForm,
} from '../utility/authValidators.js'

export default function LoginPage() {
  const [form, setForm] = useState({
    loginValue: '',
    password: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from || '/'

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
    if (formError) setFormError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const validationErrors = validateLoginForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    setFieldErrors({})
    setFormError('')

    try {
      const payload = buildLoginPayload(form)
      const result = await login(payload)
      const target = result?.user?.role === 'ADMIN' ? '/admin' : redirectTo
      navigate(target, { replace: true })
    } catch (err) {
      const apiFieldErrors = mapApiValidationErrors(err?.details)

      if (apiFieldErrors.email || apiFieldErrors.username || apiFieldErrors.identifier) {
        apiFieldErrors.loginValue =
          apiFieldErrors.email || apiFieldErrors.username || apiFieldErrors.identifier
        delete apiFieldErrors.email
        delete apiFieldErrors.username
        delete apiFieldErrors.identifier
      }

      if (Object.keys(apiFieldErrors).length > 0) {
        setFieldErrors(apiFieldErrors)
      }

      setFormError(err?.message || 'Unable to log in. Please check your credentials.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your bookings and discover upcoming events."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-primary hover:text-primary-hover">
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-error/20 bg-error-subtle px-3.5 py-3 text-sm text-on-error-subtle"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <FormField
          id="loginValue"
          name="loginValue"
          label="Email or username"
          type="text"
          value={form.loginValue}
          onChange={handleChange}
          placeholder="you@example.com or username"
          autoComplete="username"
          icon={User}
          error={fieldErrors.loginValue}
          disabled={isSubmitting}
          required
        />

        <PasswordField
          id="password"
          name="password"
          label="Password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={fieldErrors.password}
          disabled={isSubmitting}
          required
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Logging in...
            </>
          ) : (
            'Log in'
          )}
        </button>
      </form>
    </AuthLayout>
  )
}
