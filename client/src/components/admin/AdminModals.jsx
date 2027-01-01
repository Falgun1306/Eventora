import { useEffect, useState } from 'react'
import {
  AlertCircle,
  BadgeCheck,
  Building2,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react'
import { buildDiffPayload, formatDate, getInitials, mapFieldErrors } from './adminUtils.js'

const INPUT_CLASS =
  'w-full rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] px-3 py-2 text-sm text-[#111417] outline-none transition-colors focus:border-[#3385F0] focus:bg-white disabled:cursor-not-allowed disabled:opacity-60'

function ModalShell({ title, subtitle, onClose, maxWidth = 'max-w-lg', children }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080A]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-[#DBE6EB] bg-white shadow-xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EBF2F5] px-6 py-4">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#111417]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#77878F]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#77878F] transition-colors hover:bg-[#EBF2F5] hover:text-[#111417]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

function Field({ label, name, error, hint, required, children }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-xs font-semibold text-[#262D30]">
        {label}
        {required && <span className="ml-0.5 text-[#D02241]">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-[11px] text-[#77878F]">{hint}</p>}
      {error && <p className="mt-1 text-[11px] font-medium text-[#D02241]">{error}</p>}
    </div>
  )
}

function ErrorAlert({ message }) {
  if (!message) return null
  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-2 rounded-xl border border-[#F2C1CA] bg-[#F9E2E6] px-3.5 py-2.5 text-xs font-medium text-[#91182D]"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D02241]" />
      <span>{message}</span>
    </div>
  )
}

export function ConfirmModal({
  title,
  description,
  confirmLabel = 'Confirm',
  tone = 'danger',
  isSubmitting = false,
  error = '',
  onConfirm,
  onClose,
}) {
  const buttonStyle =
    tone === 'danger'
      ? 'bg-[#D02241] hover:bg-[#B11D37] text-white'
      : tone === 'warning'
        ? 'bg-[#F68D2A] hover:bg-[#D17824] text-white'
        : 'bg-[#3385F0] hover:bg-[#2B71CC] text-white'

  return (
    <ModalShell title={title} onClose={onClose} maxWidth="max-w-md">
      <ErrorAlert message={error} />
      <p className="text-sm leading-relaxed text-[#4D595E]">{description}</p>
      <div className="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-xl bg-[#EBF2F5] px-4 py-2 text-xs font-semibold text-[#1B2124] transition-colors hover:bg-[#DBE6EB] disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isSubmitting}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${buttonStyle}`}
        >
          {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </ModalShell>
  )
}

export function DetailModal({ entity, kind = 'user', onClose }) {
  if (!entity) return null
  const isOrganizer = kind === 'organizer'
  const profile = entity.profile

  const accountFields = [
    { label: 'Full Name', value: entity.name },
    { label: 'Username', value: entity.username ? `@${entity.username}` : '—' },
    { label: 'Email', value: entity.email },
    { label: 'Phone', value: entity.phone || 'Not set' },
    { label: 'Role', value: entity.role },
    { label: 'Status', value: entity.status },
    { label: 'Email Verified', value: entity.emailVerifiedAt ? formatDate(entity.emailVerifiedAt) : 'Not verified' },
    { label: 'Joined', value: formatDate(entity.createdAt) },
  ]

  const orgFields = isOrganizer
    ? [
        { label: 'Organization Name', value: profile?.organizationName || '—' },
        { label: 'Organizer Name', value: profile?.organizerName || '—' },
        { label: 'Slug', value: profile?.slug || '—' },
        { label: 'Verification', value: profile?.isVerified ? 'Verified' : 'Unverified' },
        { label: 'Support Email', value: profile?.supportEmail || 'Not set' },
        { label: 'Support Phone', value: profile?.supportPhone || 'Not set' },
        { label: 'Website', value: profile?.websiteUrl || 'Not set' },
        { label: 'Bio', value: profile?.bio || 'No bio provided' },
      ]
    : []

  return (
    <ModalShell
      title={isOrganizer ? 'Organizer Details' : 'User Details'}
      subtitle={`ID: ${entity.id}`}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <div className="flex flex-wrap items-center gap-4 border-b border-[#EBF2F5] pb-5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3FD] text-lg font-bold text-[#3385F0]">
          {getInitials(isOrganizer ? profile?.organizationName || entity.name : entity.name)}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold text-[#111417]">
            {isOrganizer && profile?.organizationName ? profile.organizationName : entity.name}
          </h3>
          <p className="flex items-center gap-1.5 text-xs text-[#77878F]">
            <Mail className="h-3.5 w-3.5" />
            {entity.email}
            {entity.phone && (
              <>
                <span className="mx-1">·</span>
                <Phone className="h-3.5 w-3.5" />
                {entity.phone}
              </>
            )}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                entity.status === 'ACTIVE'
                  ? 'bg-[#E6F5F0] text-[#099F69]'
                  : 'bg-[#F9E2E6] text-[#D02241]'
              }`}
            >
              {entity.status}
            </span>
            {isOrganizer && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  profile?.isVerified
                    ? 'bg-[#EAF3FD] text-[#245DA8]'
                    : 'bg-[#FEEFE1] text-[#D17824]'
                }`}
              >
                <BadgeCheck className="h-3 w-3" />
                {profile?.isVerified ? 'Verified' : 'Unverified'}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77878F]">
          <User className="h-3.5 w-3.5" />
          Account Information
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {accountFields.map((item) => (
            <div key={item.label} className="rounded-xl border border-[#EBF2F5] bg-[#F7FAFC] p-3">
              <p className="text-[11px] font-semibold text-[#77878F]">{item.label}</p>
              <p className="mt-0.5 break-all text-sm font-medium text-[#111417]">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {isOrganizer && (
        <div className="mt-5">
          <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77878F]">
            <Building2 className="h-3.5 w-3.5" />
            Organization Profile
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {orgFields.map((item) => (
              <div
                key={item.label}
                className={`rounded-xl border border-[#EBF2F5] bg-[#F7FAFC] p-3 ${
                  item.label === 'Bio' ? 'sm:col-span-2' : ''
                }`}
              >
                <p className="text-[11px] font-semibold text-[#77878F]">{item.label}</p>
                <p className="mt-0.5 wrap-break-word text-sm font-medium text-[#111417]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl bg-[#EBF2F5] px-4 py-2 text-xs font-semibold text-[#1B2124] hover:bg-[#DBE6EB]"
        >
          Close
        </button>
      </div>
    </ModalShell>
  )
}

export function UserFormModal({ mode = 'create', initialData = null, onSubmit, onClose }) {
  const isEdit = mode === 'edit'

  const baseState = {
    name: initialData?.name ?? '',
    username: initialData?.username ?? '',
    email: initialData?.email ?? '',
    password: '',
    phone: initialData?.phone ?? '',
    avatarUrl: initialData?.avatarUrl ?? '',
    status: initialData?.status ?? 'ACTIVE',
    emailVerified: initialData ? Boolean(initialData.emailVerifiedAt) : true,
  }

  const [form, setForm] = useState(baseState)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(e) {
    const { name, type, value, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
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
    setFieldErrors({})
    setFormError('')

    let payload
    if (isEdit) {
      const editableBase = { ...baseState }
      const editableForm = { ...form }
      delete editableBase.password
      delete editableForm.password
      payload = buildDiffPayload(editableBase, editableForm)
      if (Object.keys(payload).length === 0) {
        setFormError('Change at least one field before saving.')
        return
      }
    } else {
      payload = { ...form }
    }

    setIsSubmitting(true)
    try {
      await onSubmit(payload)
      onClose()
    } catch (err) {
      setFieldErrors(mapFieldErrors(err?.details))
      setFormError(err?.message || 'Unable to save user.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ModalShell
      title={isEdit ? 'Edit User' : 'Add New User'}
      subtitle={isEdit ? `Updating ${initialData?.email}` : 'Creates a new ATTENDEE account'}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <ErrorAlert message={formError} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Full Name" name="name" error={fieldErrors.name} required>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Riya Patel"
              className={INPUT_CLASS}
              disabled={isSubmitting}
            />
          </Field>

          <Field label="Username" name="username" error={fieldErrors.username} required>
            <input
              id="username"
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              placeholder="riya_patel"
              className={INPUT_CLASS}
              disabled={isSubmitting}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Email Address" name="email" error={fieldErrors.email} required>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="riya@example.com"
              className={INPUT_CLASS}
              disabled={isSubmitting}
            />
          </Field>

          {!isEdit ? (
            <Field label="Password" name="password" error={fieldErrors.password} required>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min 8 characters"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>
          ) : (
            <Field label="Status" name="status" error={fieldErrors.status}>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className={INPUT_CLASS}
                disabled={isSubmitting}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="BLOCKED">BLOCKED</option>
              </select>
            </Field>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Phone" name="phone" error={fieldErrors.phone}>
            <input
              id="phone"
              name="phone"
              type="text"
              value={form.phone}
              onChange={handleChange}
              placeholder="9825011122"
              className={INPUT_CLASS}
              disabled={isSubmitting}
            />
          </Field>

          <Field label="Avatar URL" name="avatarUrl" error={fieldErrors.avatarUrl}>
            <input
              id="avatarUrl"
              name="avatarUrl"
              type="url"
              value={form.avatarUrl}
              onChange={handleChange}
              placeholder="https://example.com/avatar.png"
              className={INPUT_CLASS}
              disabled={isSubmitting}
            />
          </Field>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EBF2F5] bg-[#F7FAFC] px-4 py-3">
          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#262D30]">
            <input
              type="checkbox"
              name="emailVerified"
              checked={form.emailVerified}
              onChange={handleChange}
              disabled={isSubmitting}
              className="h-4 w-4 rounded border-[#DBE6EB] text-[#3385F0]"
            />
            <ShieldCheck className="h-4 w-4 text-[#099F69]" />
            Mark email as verified
          </label>

          {!isEdit && (
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              disabled={isSubmitting}
              className="rounded-lg border border-[#DBE6EB] bg-white px-2.5 py-1 text-xs font-semibold text-[#262D30] outline-none"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="BLOCKED">BLOCKED</option>
            </select>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl bg-[#EBF2F5] px-4 py-2 text-xs font-semibold text-[#1B2124] hover:bg-[#DBE6EB] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3385F0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2B71CC] disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {isEdit ? 'Save Changes' : 'Create User'}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}

export function OrganizerFormModal({ mode = 'create', initialData = null, onSubmit, onClose }) {
  const isEdit = mode === 'edit'
  const profile = initialData?.profile

  const baseState = {
    name: initialData?.name ?? '',
    username: initialData?.username ?? '',
    email: initialData?.email ?? '',
    password: '',
    phone: initialData?.phone ?? '',
    avatarUrl: initialData?.avatarUrl ?? '',
    status: initialData?.status ?? 'ACTIVE',
    emailVerified: initialData ? Boolean(initialData.emailVerifiedAt) : true,
    organizationName: profile?.organizationName ?? '',
    organizerName: profile?.organizerName ?? '',
    slug: profile?.slug ?? '',
    bio: profile?.bio ?? '',
    websiteUrl: profile?.websiteUrl ?? '',
    supportEmail: profile?.supportEmail ?? '',
    supportPhone: profile?.supportPhone ?? '',
    logoUrl: profile?.logoUrl ?? '',
    isVerified: Boolean(profile?.isVerified),
  }

  const [form, setForm] = useState(baseState)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(e) {
    const { name, type, value, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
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
    setFieldErrors({})
    setFormError('')

    let payload
    if (isEdit) {
      const editableBase = { ...baseState }
      const editableForm = { ...form }
      delete editableBase.password
      delete editableForm.password
      payload = buildDiffPayload(editableBase, editableForm)
      if (Object.keys(payload).length === 0) {
        setFormError('Change at least one field before saving.')
        return
      }
    } else {
      payload = { ...form }
    }

    setIsSubmitting(true)
    try {
      await onSubmit(payload)
      onClose()
    } catch (err) {
      setFieldErrors(mapFieldErrors(err?.details))
      setFormError(err?.message || 'Unable to save organizer.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ModalShell
      title={isEdit ? 'Edit Organizer' : 'Add New Organizer'}
      subtitle={
        isEdit
          ? `Updating ${profile?.organizationName || initialData?.email}`
          : 'Creates an ORGANIZER account and organization profile together'
      }
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <ErrorAlert message={formError} />

        <div>
          <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77878F]">
            <User className="h-3.5 w-3.5" />
            Account Information
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full Name" name="name" error={fieldErrors.name} required>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Aarav Mehta"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>

            <Field label="Username" name="username" error={fieldErrors.username} required>
              <input
                id="username"
                name="username"
                type="text"
                value={form.username}
                onChange={handleChange}
                placeholder="aarav_events"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>

            <Field label="Email Address" name="email" error={fieldErrors.email} required>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="aarav@stagecraft.test"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>

            {!isEdit ? (
              <Field label="Password" name="password" error={fieldErrors.password} required>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 8 characters"
                  className={INPUT_CLASS}
                  disabled={isSubmitting}
                />
              </Field>
            ) : (
              <Field label="Status" name="status" error={fieldErrors.status}>
                <select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className={INPUT_CLASS}
                  disabled={isSubmitting}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="BLOCKED">BLOCKED</option>
                </select>
              </Field>
            )}

            <Field label="Phone" name="phone" error={fieldErrors.phone}>
              <input
                id="phone"
                name="phone"
                type="text"
                value={form.phone}
                onChange={handleChange}
                placeholder="9811122233"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>

            <Field label="Avatar URL" name="avatarUrl" error={fieldErrors.avatarUrl}>
              <input
                id="avatarUrl"
                name="avatarUrl"
                type="url"
                value={form.avatarUrl}
                onChange={handleChange}
                placeholder="https://example.com/avatar.png"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>
          </div>
        </div>

        <div className="border-t border-[#EBF2F5] pt-5">
          <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77878F]">
            <Building2 className="h-3.5 w-3.5" />
            Organization Profile
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Organization Name"
              name="organizationName"
              error={fieldErrors.organizationName}
              required
            >
              <input
                id="organizationName"
                name="organizationName"
                type="text"
                value={form.organizationName}
                onChange={handleChange}
                placeholder="StageCraft Live"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>

            <Field label="Organizer Display Name" name="organizerName" error={fieldErrors.organizerName}>
              <input
                id="organizerName"
                name="organizerName"
                type="text"
                value={form.organizerName}
                onChange={handleChange}
                placeholder="Defaults to full name"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>

            <Field
              label="Slug"
              name="slug"
              error={fieldErrors.slug}
              hint="Optional — auto-generated if left blank"
            >
              <input
                id="slug"
                name="slug"
                type="text"
                value={form.slug}
                onChange={handleChange}
                placeholder="stagecraft-live"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>

            <Field label="Website URL" name="websiteUrl" error={fieldErrors.websiteUrl}>
              <input
                id="websiteUrl"
                name="websiteUrl"
                type="url"
                value={form.websiteUrl}
                onChange={handleChange}
                placeholder="https://stagecraft.example.com"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>

            <Field label="Support Email" name="supportEmail" error={fieldErrors.supportEmail}>
              <input
                id="supportEmail"
                name="supportEmail"
                type="email"
                value={form.supportEmail}
                onChange={handleChange}
                placeholder="support@stagecraft.test"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>

            <Field label="Support Phone" name="supportPhone" error={fieldErrors.supportPhone}>
              <input
                id="supportPhone"
                name="supportPhone"
                type="text"
                value={form.supportPhone}
                onChange={handleChange}
                placeholder="9811122233"
                className={INPUT_CLASS}
                disabled={isSubmitting}
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Logo URL" name="logoUrl" error={fieldErrors.logoUrl}>
                <input
                  id="logoUrl"
                  name="logoUrl"
                  type="url"
                  value={form.logoUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                  className={INPUT_CLASS}
                  disabled={isSubmitting}
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field label="Bio" name="bio" error={fieldErrors.bio}>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Brief description of the organizer and their events..."
                  className={INPUT_CLASS}
                  disabled={isSubmitting}
                />
              </Field>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 rounded-xl border border-[#EBF2F5] bg-[#F7FAFC] px-4 py-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#262D30]">
            <input
              type="checkbox"
              name="isVerified"
              checked={form.isVerified}
              onChange={handleChange}
              disabled={isSubmitting}
              className="h-4 w-4 rounded border-[#DBE6EB] text-[#3385F0]"
            />
            <BadgeCheck className="h-4 w-4 text-[#3385F0]" />
            Verified organizer
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#262D30]">
            <input
              type="checkbox"
              name="emailVerified"
              checked={form.emailVerified}
              onChange={handleChange}
              disabled={isSubmitting}
              className="h-4 w-4 rounded border-[#DBE6EB] text-[#099F69]"
            />
            <ShieldCheck className="h-4 w-4 text-[#099F69]" />
            Email verified
          </label>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl bg-[#EBF2F5] px-4 py-2 text-xs font-semibold text-[#1B2124] hover:bg-[#DBE6EB] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3385F0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2B71CC] disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {isEdit ? 'Save Changes' : 'Create Organizer'}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}
