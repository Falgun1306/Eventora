import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Calendar,
  Clock,
  Globe,
  Loader2,
  MapPin,
  Plus,
  Star,
  Ticket,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { mapFieldErrors } from './adminUtils.js'

const INPUT_CLASS =
  'w-full rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] px-3 py-2 text-sm text-[#111417] outline-none transition-colors focus:border-[#3385F0] focus:bg-white disabled:cursor-not-allowed disabled:opacity-60'

function toDateTimeLocal(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function toIsoString(localValue) {
  if (!localValue) return ''
  const date = new Date(localValue)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

function createEmptyTicket(defaultStart = '', defaultEnd = '') {
  return {
    name: '',
    description: '',
    priceRupees: '0',
    totalQuantity: '100',
    saleStart: defaultStart,
    saleEnd: defaultEnd,
  }
}

function createEmptySpeaker() {
  return { name: '', title: '', company: '', bio: '', avatarUrl: '' }
}

function createEmptyScheduleItem() {
  return { startTime: '09:00', endTime: '10:00', title: '', description: '' }
}

function FieldError({ message }) {
  if (!message) return null
  return <p className="mt-1 text-[11px] font-medium text-[#D02241]">{message}</p>
}

export default function EventFormModal({
  mode = 'create',
  initialData = null,
  categories = [],
  venues = [],
  organizers = [],
  onSubmit,
  onClose,
}) {
  const isEdit = mode === 'edit'

  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  const [defaults] = useState(() => {
    const nowMs = Date.now()
    return {
      saleStart: toDateTimeLocal(new Date(nowMs).toISOString()),
      eventStart: toDateTimeLocal(new Date(nowMs + 7 * 24 * 60 * 60 * 1000).toISOString()),
      eventEnd: toDateTimeLocal(
        new Date(nowMs + 7 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000).toISOString(),
      ),
    }
  })

  const defaultSaleStart = defaults.saleStart
  const defaultEventStart = defaults.eventStart
  const defaultEventEnd = defaults.eventEnd

  const [form, setForm] = useState({
    title: initialData?.title ?? '',
    slug: initialData?.slug ?? '',
    description: initialData?.description ?? '',
    bannerUrl: initialData?.bannerUrl ?? '',
    organizerId: initialData?.organizerId ?? organizers[0]?.id ?? '',
    categoryId: initialData?.category?.id ?? categories[0]?.id ?? '',
    startTime: initialData ? toDateTimeLocal(initialData.startTime) : defaultEventStart,
    endTime: initialData ? toDateTimeLocal(initialData.endTime) : defaultEventEnd,
    timezone: initialData?.timezone ?? 'Asia/Kolkata',
    capacity: String(initialData?.capacity ?? 100),
    status: initialData?.status ?? 'DRAFT',
    isFeatured: Boolean(initialData?.isFeatured),
  })

  const [locationMode, setLocationMode] = useState(
    initialData ? (initialData.isOnline ? 'online' : 'existing') : 'existing',
  )
  const [venueId, setVenueId] = useState(initialData?.venue?.id ?? venues[0]?.id ?? '')
  const [newVenue, setNewVenue] = useState({
    name: '',
    addressLine: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    capacity: '',
  })

  const [highlightsText, setHighlightsText] = useState(
    (initialData?.highlights ?? []).join('\n'),
  )

  const [ticketTypes, setTicketTypes] = useState(() =>
    initialData?.ticketTypes?.length
      ? initialData.ticketTypes.map((t) => ({
          id: t.id,
          name: t.name ?? '',
          description: t.description ?? '',
          priceRupees: String((t.pricePaise ?? 0) / 100),
          totalQuantity: String(t.totalQuantity ?? 1),
          soldQuantity: t.soldQuantity ?? 0,
          saleStart: toDateTimeLocal(t.saleStart),
          saleEnd: toDateTimeLocal(t.saleEnd),
        }))
      : [createEmptyTicket(defaultSaleStart, defaultEventStart)],
  )

  const [speakers, setSpeakers] = useState(() =>
    initialData?.speakers?.length
      ? initialData.speakers.map((s) => ({
          name: s.name ?? '',
          title: s.title ?? '',
          company: s.company ?? '',
          bio: s.bio ?? '',
          avatarUrl: s.avatarUrl ?? '',
        }))
      : [],
  )

  const [schedule, setSchedule] = useState(() =>
    initialData?.schedule?.length
      ? initialData.schedule.map((item) => ({
          startTime: item.startTime ?? '09:00',
          endTime: item.endTime ?? '10:00',
          title: item.title ?? '',
          description: item.description ?? '',
        }))
      : [],
  )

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

  function updateVenueField(name, value) {
    setNewVenue((prev) => ({ ...prev, [name]: value }))
    if (formError) setFormError('')
  }

  function updateTicket(index, field, value) {
    setTicketTypes((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    )
  }

  function updateSpeaker(index, field, value) {
    setSpeakers((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    )
  }

  function updateScheduleItem(index, field, value) {
    setSchedule((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFieldErrors({})
    setFormError('')

    const highlights = highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    const payload = {
      organizerId: form.organizerId,
      categoryId: form.categoryId,
      title: form.title.trim(),
      description: form.description.trim(),
      highlights,
      startTime: toIsoString(form.startTime),
      endTime: toIsoString(form.endTime),
      timezone: form.timezone.trim() || 'Asia/Kolkata',
      capacity: Number(form.capacity),
      status: form.status,
      isFeatured: form.isFeatured,
      isOnline: locationMode === 'online',
      ticketTypes: ticketTypes.map((t) => {
        const numericRupees = Number(t.priceRupees)
        const base = {
          name: t.name.trim(),
          description: t.description.trim() || null,
          pricePaise: Number.isFinite(numericRupees) ? Math.round(numericRupees * 100) : 0,
          totalQuantity: Number(t.totalQuantity),
          saleStart: toIsoString(t.saleStart),
          saleEnd: toIsoString(t.saleEnd),
        }
        return t.id ? { id: t.id, ...base } : base
      }),
      speakers: speakers
        .filter((s) => s.name.trim())
        .map((s) => ({
          name: s.name.trim(),
          title: s.title.trim() || null,
          company: s.company.trim() || null,
          bio: s.bio.trim() || null,
          avatarUrl: s.avatarUrl.trim() || null,
        })),
      schedule: schedule
        .filter((item) => item.title.trim())
        .map((item) => ({
          startTime: item.startTime,
          endTime: item.endTime,
          title: item.title.trim(),
          description: item.description.trim() || null,
        })),
    }

    if (form.slug.trim()) {
      payload.slug = form.slug.trim().toLowerCase()
    }
    if (form.bannerUrl.trim()) {
      payload.bannerUrl = form.bannerUrl.trim()
    } else if (isEdit) {
      payload.bannerUrl = null
    }

    if (locationMode === 'existing' && venueId) {
      payload.venueId = venueId
    } else if (locationMode === 'new') {
      const cleanedVenue = {
        name: newVenue.name.trim(),
        city: newVenue.city.trim(),
        country: newVenue.country.trim() || 'India',
      }
      if (newVenue.addressLine.trim()) cleanedVenue.addressLine = newVenue.addressLine.trim()
      if (newVenue.state.trim()) cleanedVenue.state = newVenue.state.trim()
      if (newVenue.postalCode.trim()) cleanedVenue.postalCode = newVenue.postalCode.trim()
      if (newVenue.capacity) cleanedVenue.capacity = Number(newVenue.capacity)
      payload.newVenue = cleanedVenue
    }

    setIsSubmitting(true)
    try {
      await onSubmit(payload)
      onClose()
    } catch (err) {
      const mapped = mapFieldErrors(err?.details)
      setFieldErrors(mapped)
      setFormError(err?.message || 'Unable to save event.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080A]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Edit Event' : 'Create Event'}
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DBE6EB] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#EBF2F5] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#111417]">
              {isEdit ? 'Edit Event' : 'Create New Event'}
            </h2>
            <p className="mt-0.5 text-xs text-[#77878F]">
              {isEdit
                ? `Editing "${initialData?.title}"`
                : 'Configure event details, venue, tickets, speakers, and agenda'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#77878F] hover:bg-[#EBF2F5] hover:text-[#111417]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#F2C1CA] bg-[#F9E2E6] px-3.5 py-2.5 text-xs font-medium text-[#91182D]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D02241]" />
                <span>{formError}</span>
              </div>
            )}

            {/* 1. Basic Info */}
            <section className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#77878F]">
                Basic Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    Event Title <span className="text-[#D02241]">*</span>
                  </label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Ahmedabad Tech & Cloud Summit 2027"
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  />
                  <FieldError message={fieldErrors.title} />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    Slug <span className="font-normal text-[#9CAEB8]">(optional)</span>
                  </label>
                  <input
                    name="slug"
                    value={form.slug}
                    onChange={handleChange}
                    placeholder="Auto-generated from title"
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  />
                  <FieldError message={fieldErrors.slug} />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    Banner URL
                  </label>
                  <input
                    name="bannerUrl"
                    value={form.bannerUrl}
                    onChange={handleChange}
                    placeholder="/images/event_ahmedabad_tech_conference.jpeg"
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  />
                  <FieldError message={fieldErrors.bannerUrl} />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    Organizer <span className="text-[#D02241]">*</span>
                  </label>
                  <select
                    name="organizerId"
                    value={form.organizerId}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  >
                    <option value="">Select organizer</option>
                    {organizers.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.profile?.organizationName || org.name} ({org.email})
                      </option>
                    ))}
                  </select>
                  <FieldError message={fieldErrors.organizerId} />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    Category <span className="text-[#D02241]">*</span>
                  </label>
                  <select
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <FieldError message={fieldErrors.categoryId} />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    Description <span className="text-[#D02241]">*</span>
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Write a clear overview of the event..."
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  />
                  <FieldError message={fieldErrors.description} />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    Highlights <span className="font-normal text-[#9CAEB8]">(one per line)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    placeholder={'12 technical sessions across 2 tracks\nLunch & networking\nGST-compliant invoice'}
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 rounded-xl border border-[#EBF2F5] bg-[#F7FAFC] px-4 py-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-[#262D30]">Status:</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="rounded-lg border border-[#DBE6EB] bg-white px-2.5 py-1 text-xs font-semibold text-[#262D30] outline-none"
                    disabled={isSubmitting}
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    {isEdit && <option value="CANCELLED">CANCELLED</option>}
                    {isEdit && <option value="COMPLETED">COMPLETED</option>}
                  </select>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#262D30]">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={form.isFeatured}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="h-4 w-4 rounded border-[#DBE6EB] text-[#3385F0]"
                  />
                  <Star className="h-4 w-4 text-[#F68D2A]" />
                  Featured event
                </label>
              </div>
            </section>

            {/* 2. Date & Capacity */}
            <section className="space-y-4 border-t border-[#EBF2F5] pt-5">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77878F]">
                <Calendar className="h-3.5 w-3.5" />
                Date &amp; Capacity
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    Start Time <span className="text-[#D02241]">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="startTime"
                    value={form.startTime}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  />
                  <FieldError message={fieldErrors.startTime} />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    End Time <span className="text-[#D02241]">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="endTime"
                    value={form.endTime}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  />
                  <FieldError message={fieldErrors.endTime} />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    Timezone
                  </label>
                  <input
                    name="timezone"
                    value={form.timezone}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                    Total Capacity <span className="text-[#D02241]">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  />
                  <FieldError message={fieldErrors.capacity} />
                </div>
              </div>
            </section>

            {/* 3. Location Mode */}
            <section className="space-y-4 border-t border-[#EBF2F5] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77878F]">
                  <MapPin className="h-3.5 w-3.5" />
                  Location &amp; Venue
                </h3>

                <div className="inline-flex rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] p-0.5">
                  {[
                    { id: 'online', label: 'Online', icon: Globe },
                    { id: 'existing', label: 'Existing Venue', icon: MapPin },
                    { id: 'new', label: 'New Venue', icon: Plus },
                  ].map((option) => {
                    const Icon = option.icon
                    const active = locationMode === option.id
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setLocationMode(option.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-white text-[#3385F0] shadow-xs'
                            : 'text-[#4D595E] hover:text-[#111417]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {option.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {locationMode === 'online' && (
                <p className="rounded-xl border border-[#EBF2F5] bg-[#F7FAFC] px-4 py-3 text-xs text-[#4D595E]">
                  This event will be marked as <strong>Online</strong> (`venueId: null`).
                </p>
              )}

              {locationMode === 'existing' && (
                <div>
                  <select
                    value={venueId}
                    onChange={(e) => setVenueId(e.target.value)}
                    className={INPUT_CLASS}
                    disabled={isSubmitting}
                  >
                    <option value="">Select an existing venue</option>
                    {venues.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} — {v.city}
                        {v.state ? `, ${v.state}` : ''}
                      </option>
                    ))}
                  </select>
                  <FieldError message={fieldErrors.venueId} />
                </div>
              )}

              {locationMode === 'new' && (
                <div className="grid grid-cols-1 gap-3.5 rounded-xl border border-[#EBF2F5] bg-[#F7FAFC] p-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#262D30]">
                      Venue Name <span className="text-[#D02241]">*</span>
                    </label>
                    <input
                      value={newVenue.name}
                      onChange={(e) => updateVenueField('name', e.target.value)}
                      placeholder="Mahatma Mandir Convention Centre"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={fieldErrors['newVenue.name']} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#262D30]">
                      City <span className="text-[#D02241]">*</span>
                    </label>
                    <input
                      value={newVenue.city}
                      onChange={(e) => updateVenueField('city', e.target.value)}
                      placeholder="Ahmedabad"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={fieldErrors['newVenue.city']} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#262D30]">
                      Address Line
                    </label>
                    <input
                      value={newVenue.addressLine}
                      onChange={(e) => updateVenueField('addressLine', e.target.value)}
                      placeholder="Sector 13C, Gandhinagar Highway"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#262D30]">
                      State
                    </label>
                    <input
                      value={newVenue.state}
                      onChange={(e) => updateVenueField('state', e.target.value)}
                      placeholder="Gujarat"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#262D30]">
                        Postal Code
                      </label>
                      <input
                        value={newVenue.postalCode}
                        onChange={(e) => updateVenueField('postalCode', e.target.value)}
                        placeholder="382016"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#262D30]">
                        Capacity
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={newVenue.capacity}
                        onChange={(e) => updateVenueField('capacity', e.target.value)}
                        placeholder="500"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* 4. Ticket Types */}
            <section className="space-y-3 border-t border-[#EBF2F5] pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77878F]">
                    <Ticket className="h-3.5 w-3.5" />
                    Ticket Types
                  </h3>
                  <FieldError message={fieldErrors.ticketTypes} />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTicketTypes((prev) => [
                      ...prev,
                      createEmptyTicket(defaultSaleStart, form.startTime || defaultEventStart),
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#EAF3FD] px-3 py-1.5 text-xs font-semibold text-[#3385F0] hover:bg-[#C6DDFB]/60"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Ticket Tier
                </button>
              </div>

              <div className="space-y-3">
                {ticketTypes.map((ticket, index) => (
                  <div
                    key={ticket.id || `new-${index}`}
                    className="rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#262D30]">
                        Tier #{index + 1}
                        {ticket.soldQuantity > 0 && (
                          <span className="ml-2 rounded-full bg-[#E6F5F0] px-2 py-0.5 text-[10px] font-semibold text-[#099F69]">
                            {ticket.soldQuantity} sold
                          </span>
                        )}
                      </span>
                      {ticketTypes.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setTicketTypes((prev) => prev.filter((_, i) => i !== index))
                          }
                          className="rounded-lg p-1 text-[#D02241] hover:bg-[#F9E2E6]"
                          title="Remove ticket tier"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold text-[#4D595E]">
                          Name *
                        </label>
                        <input
                          value={ticket.name}
                          onChange={(e) => updateTicket(index, 'name', e.target.value)}
                          placeholder="Early Bird / Regular / VIP"
                          className={INPUT_CLASS}
                        />
                        <FieldError message={fieldErrors[`ticketTypes.${index}.name`]} />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#4D595E]">
                          Price (₹) *
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={ticket.priceRupees}
                          onChange={(e) => updateTicket(index, 'priceRupees', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#4D595E]">
                          Total Qty *
                        </label>
                        <input
                          type="number"
                          min={Math.max(1, ticket.soldQuantity || 0)}
                          value={ticket.totalQuantity}
                          onChange={(e) => updateTicket(index, 'totalQuantity', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold text-[#4D595E]">
                          Description
                        </label>
                        <input
                          value={ticket.description}
                          onChange={(e) => updateTicket(index, 'description', e.target.value)}
                          placeholder="What's included in this pass"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#4D595E]">
                          Sale Start *
                        </label>
                        <input
                          type="datetime-local"
                          value={ticket.saleStart}
                          onChange={(e) => updateTicket(index, 'saleStart', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#4D595E]">
                          Sale End *
                        </label>
                        <input
                          type="datetime-local"
                          value={ticket.saleEnd}
                          onChange={(e) => updateTicket(index, 'saleEnd', e.target.value)}
                          className={INPUT_CLASS}
                        />
                        <FieldError message={fieldErrors[`ticketTypes.${index}.saleEnd`]} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. Speakers (optional) */}
            <section className="space-y-3 border-t border-[#EBF2F5] pt-5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77878F]">
                  <Users className="h-3.5 w-3.5" />
                  Speakers <span className="font-normal normal-case text-[#9CAEB8]">(optional)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setSpeakers((prev) => [...prev, createEmptySpeaker()])}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#EBF2F5] px-3 py-1.5 text-xs font-semibold text-[#1B2124] hover:bg-[#DBE6EB]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Speaker
                </button>
              </div>

              {speakers.map((speaker, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] p-3.5 sm:grid-cols-2"
                >
                  <div className="flex items-center justify-between sm:col-span-2">
                    <span className="text-xs font-bold text-[#262D30]">Speaker #{index + 1}</span>
                    <button
                      type="button"
                      onClick={() => setSpeakers((prev) => prev.filter((_, i) => i !== index))}
                      className="rounded-lg p-1 text-[#D02241] hover:bg-[#F9E2E6]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    value={speaker.name}
                    onChange={(e) => updateSpeaker(index, 'name', e.target.value)}
                    placeholder="Speaker name *"
                    className={INPUT_CLASS}
                  />
                  <input
                    value={speaker.title}
                    onChange={(e) => updateSpeaker(index, 'title', e.target.value)}
                    placeholder="Title (e.g. Principal Architect)"
                    className={INPUT_CLASS}
                  />
                  <input
                    value={speaker.company}
                    onChange={(e) => updateSpeaker(index, 'company', e.target.value)}
                    placeholder="Company"
                    className={INPUT_CLASS}
                  />
                  <input
                    value={speaker.avatarUrl}
                    onChange={(e) => updateSpeaker(index, 'avatarUrl', e.target.value)}
                    placeholder="Avatar URL"
                    className={INPUT_CLASS}
                  />
                </div>
              ))}
            </section>

            {/* 6. Schedule & Agenda (optional) */}
            <section className="space-y-3 border-t border-[#EBF2F5] pt-5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77878F]">
                  <Clock className="h-3.5 w-3.5" />
                  Schedule &amp; Agenda{' '}
                  <span className="font-normal normal-case text-[#9CAEB8]">(optional)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setSchedule((prev) => [...prev, createEmptyScheduleItem()])}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#EBF2F5] px-3 py-1.5 text-xs font-semibold text-[#1B2124] hover:bg-[#DBE6EB]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Session
                </button>
              </div>

              {schedule.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] p-3.5 sm:grid-cols-12"
                >
                  <div className="sm:col-span-2">
                    <input
                      type="time"
                      value={item.startTime}
                      onChange={(e) => updateScheduleItem(index, 'startTime', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="time"
                      value={item.endTime}
                      onChange={(e) => updateScheduleItem(index, 'endTime', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      value={item.title}
                      onChange={(e) => updateScheduleItem(index, 'title', e.target.value)}
                      placeholder="Session title *"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      value={item.description}
                      onChange={(e) => updateScheduleItem(index, 'description', e.target.value)}
                      placeholder="Short description / speaker"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="flex items-center justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => setSchedule((prev) => prev.filter((_, i) => i !== index))}
                      className="rounded-lg p-1.5 text-[#D02241] hover:bg-[#F9E2E6]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>

          {/* Sticky footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#EBF2F5] bg-white px-6 py-4">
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#3385F0] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2B71CC] disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isEdit ? 'Save Event Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
