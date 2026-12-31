import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, AtSign, Loader2, Mail, Phone, User } from 'lucide-react'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import FormField from '../components/auth/FormField.jsx'
import PasswordField from '../components/auth/PasswordField.jsx'
import { useAuth } from '../hooks/useAuth.jsx'
import {
  mapApiValidationErrors,
  validateRegisterFrom,
} from '../utility/authValidators.js'

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    phone: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register } = useAuth()
  const navigate = useNavigate()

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

    const validationErrors = validateRegisterFrom(form)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    setFieldErrors({})
    setFormError('')

    try {
      await register({
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone.trim(),
      })
      navigate('/', { replace: true })
    } catch (err) {
      const apiFieldErrors = mapApiValidationErrors(err?.details)

      if (err?.code === 'USERNAME_ALREADY_EXISTS') {
        apiFieldErrors.username = err.message
      } else if (err?.code === 'EMAIL_ALREADY_EXISTS') {
        apiFieldErrors.email = err.message
      }

      if (Object.keys(apiFieldErrors).length > 0) {
        setFieldErrors(apiFieldErrors)
      }

      setFormError(err?.message || 'Unable to create your account. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Eventora to discover events and book tickets in seconds."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:text-primary-hover">
            Log in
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
          id="name"
          name="name"
          label="Full name"
          type="text"
          value={form.name}
          onChange={handleChange}
          placeholder="Enter your full name"
          autoComplete="name"
          icon={User}
          error={fieldErrors.name}
          disabled={isSubmitting}
          required
        />

        <FormField
          id="username"
          name="username"
          label="Username"
          type="text"
          value={form.username}
          onChange={handleChange}
          placeholder="e.g. john_doe"
          autoComplete="username"
          hint="Lowercase letters, numbers, dots, underscores, or hyphens."
          icon={AtSign}
          error={fieldErrors.username}
          disabled={isSubmitting}
          required
        />

        <FormField
          id="email"
          name="email"
          label="Email address"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          icon={Mail}
          error={fieldErrors.email}
          disabled={isSubmitting}
          required
        />

        <PasswordField
          id="password"
          name="password"
          label="Password"
          value={form.password}
          onChange={handleChange}
          placeholder="Create a strong password"
          autoComplete="new-password"
          hint="Must be at least 8 characters long."
          error={fieldErrors.password}
          disabled={isSubmitting}
          required
        />

        <FormField
          id="phone"
          name="phone"
          label="Phone number"
          type="tel"
          value={form.phone}
          onChange={handleChange}
          placeholder="10-digit mobile number"
          autoComplete="tel"
          icon={Phone}
          error={fieldErrors.phone}
          disabled={isSubmitting}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Creating account...
            </>
          ) : (
            'Create account'
          )}
        </button>
      </form>
    </AuthLayout>
  )
}
