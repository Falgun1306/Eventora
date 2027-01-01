import { useEffect, useState } from 'react'
import { AlertCircle, KeyRound, Loader2, Save, ShieldCheck } from 'lucide-react'
import { getAdminProfile, updateAdminProfile } from '../../api/admin.auth.js'
import { changePassword } from '../../api/auth.api.js'
import { useAuth } from '../../hooks/useAuth.jsx'
import { buildDiffPayload, formatDate, getInitials, mapFieldErrors } from './adminUtils.js'

const INPUT_CLASS =
  'w-full rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] px-3.5 py-2.5 text-sm text-[#111417] outline-none transition-colors focus:border-[#3385F0] focus:bg-white disabled:cursor-not-allowed disabled:opacity-60'

export default function AdminAccountSection({ onNotify }) {
  const { user: authUser, refreshUser } = useAuth()

  const [profileData, setProfileData] = useState(authUser)
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const [profileBase, setProfileBase] = useState({
    name: authUser?.name ?? '',
    username: authUser?.username ?? '',
    email: authUser?.email ?? '',
    phone: authUser?.phone ?? '',
    avatarUrl: authUser?.avatarUrl ?? '',
  })
  const [profileForm, setProfileForm] = useState(profileBase)
  const [profileErrors, setProfileErrors] = useState({})
  const [profileError, setProfileError] = useState('')
  const [isSavingProfile, setIsSavingProfile] = useState(false)

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [pwErrors, setPwErrors] = useState({})
  const [pwError, setPwError] = useState('')
  const [isSavingPw, setIsSavingPw] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadProfile() {
      setIsLoadingProfile(true)
      try {
        const fresh = await getAdminProfile({ signal: controller.signal })
        if (fresh) {
          setProfileData(fresh)
          const next = {
            name: fresh.name ?? '',
            username: fresh.username ?? '',
            email: fresh.email ?? '',
            phone: fresh.phone ?? '',
            avatarUrl: fresh.avatarUrl ?? '',
          }
          setProfileBase(next)
          setProfileForm(next)
        }
      } catch (err) {
        if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return
        setProfileError(err?.message || 'Unable to fetch latest admin profile.')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingProfile(false)
        }
      }
    }

    loadProfile()
    return () => controller.abort()
  }, [])

  function handleProfileChange(e) {
    const { name, value } = e.target
    setProfileForm((prev) => ({ ...prev, [name]: value }))
    if (profileErrors[name]) {
      setProfileErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
    if (profileError) setProfileError('')
  }

  async function handleProfileSubmit(e) {
    e.preventDefault()
    setProfileErrors({})
    setProfileError('')

    const diff = buildDiffPayload(profileBase, profileForm)
    if (Object.keys(diff).length === 0) {
      setProfileError('Change at least one field before saving.')
      return
    }

    setIsSavingProfile(true)
    try {
      const updated = await updateAdminProfile(diff)
      setProfileData(updated)
      const next = {
        name: updated.name ?? '',
        username: updated.username ?? '',
        email: updated.email ?? '',
        phone: updated.phone ?? '',
        avatarUrl: updated.avatarUrl ?? '',
      }
      setProfileBase(next)
      setProfileForm(next)
      await refreshUser()
      onNotify?.('Admin profile updated successfully.')
    } catch (err) {
      setProfileErrors(mapFieldErrors(err?.details))
      setProfileError(err?.message || 'Failed to update profile.')
    } finally {
      setIsSavingProfile(false)
    }
  }

  function handlePwChange(e) {
    const { name, value } = e.target
    setPwForm((prev) => ({ ...prev, [name]: value }))
    if (pwErrors[name]) {
      setPwErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
    if (pwError) setPwError('')
  }

  async function handlePwSubmit(e) {
    e.preventDefault()
    setPwErrors({})
    setPwError('')

    if (!pwForm.currentPassword) {
      setPwErrors({ currentPassword: 'Current password is required' })
      return
    }
    if (pwForm.newPassword.length < 8) {
      setPwErrors({ newPassword: 'Password must be at least 8 characters long' })
      return
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwErrors({ confirmPassword: 'Passwords do not match' })
      return
    }

    setIsSavingPw(true)
    try {
      await changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      })
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      await refreshUser()
      onNotify?.('Password changed successfully.')
    } catch (err) {
      setPwErrors(mapFieldErrors(err?.details))
      setPwError(err?.message || 'Failed to change password.')
    } finally {
      setIsSavingPw(false)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#111417]">Account</h1>
        <p className="mt-0.5 text-sm text-[#77878F]">
          Manage your administrator profile and security credentials
        </p>
      </div>

      {/* Profile card */}
      <div className="rounded-2xl border border-[#DBE6EB] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EBF2F5] pb-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3FD] text-xl font-bold text-[#3385F0]">
              {getInitials(profileData?.name || 'Admin')}
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#111417]">
                {profileData?.name || 'Administrator'}
              </h2>
              <p className="text-sm text-[#77878F]">{profileData?.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F5F0] px-2.5 py-0.5 text-xs font-semibold text-[#099F69]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {profileData?.role || 'ADMIN'}
                </span>
                <span className="inline-flex rounded-full bg-[#EAF3FD] px-2.5 py-0.5 text-xs font-semibold text-[#245DA8]">
                  {profileData?.status || 'ACTIVE'}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-[#77878F]">
            <p>
              Joined:{' '}
              <span className="font-semibold text-[#262D30]">
                {formatDate(profileData?.createdAt)}
              </span>
            </p>
            <p className="mt-1">
              Last updated:{' '}
              <span className="font-semibold text-[#262D30]">
                {formatDate(profileData?.updatedAt)}
              </span>
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} noValidate className="mt-5 space-y-4">
          {profileError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#F2C1CA] bg-[#F9E2E6] px-3.5 py-2.5 text-xs font-medium text-[#91182D]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D02241]" />
              <span>{profileError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="admin-name" className="mb-1.5 block text-xs font-semibold text-[#262D30]">
                Full Name
              </label>
              <input
                id="admin-name"
                name="name"
                type="text"
                value={profileForm.name}
                onChange={handleProfileChange}
                disabled={isLoadingProfile || isSavingProfile}
                className={INPUT_CLASS}
              />
              {profileErrors.name && (
                <p className="mt-1 text-[11px] font-medium text-[#D02241]">{profileErrors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-username"
                className="mb-1.5 block text-xs font-semibold text-[#262D30]"
              >
                Username
              </label>
              <input
                id="admin-username"
                name="username"
                type="text"
                value={profileForm.username}
                onChange={handleProfileChange}
                disabled={isLoadingProfile || isSavingProfile}
                className={INPUT_CLASS}
              />
              {profileErrors.username && (
                <p className="mt-1 text-[11px] font-medium text-[#D02241]">
                  {profileErrors.username}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-[#262D30]"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                value={profileForm.email}
                onChange={handleProfileChange}
                disabled={isLoadingProfile || isSavingProfile}
                className={INPUT_CLASS}
              />
              {profileErrors.email && (
                <p className="mt-1 text-[11px] font-medium text-[#D02241]">
                  {profileErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-phone"
                className="mb-1.5 block text-xs font-semibold text-[#262D30]"
              >
                Phone
              </label>
              <input
                id="admin-phone"
                name="phone"
                type="text"
                value={profileForm.phone}
                onChange={handleProfileChange}
                placeholder="Leave blank to clear"
                disabled={isLoadingProfile || isSavingProfile}
                className={INPUT_CLASS}
              />
              {profileErrors.phone && (
                <p className="mt-1 text-[11px] font-medium text-[#D02241]">
                  {profileErrors.phone}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="admin-avatarUrl"
                className="mb-1.5 block text-xs font-semibold text-[#262D30]"
              >
                Avatar URL
              </label>
              <input
                id="admin-avatarUrl"
                name="avatarUrl"
                type="url"
                value={profileForm.avatarUrl}
                onChange={handleProfileChange}
                placeholder="https://example.com/avatar.png"
                disabled={isLoadingProfile || isSavingProfile}
                className={INPUT_CLASS}
              />
              {profileErrors.avatarUrl && (
                <p className="mt-1 text-[11px] font-medium text-[#D02241]">
                  {profileErrors.avatarUrl}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isLoadingProfile || isSavingProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3385F0] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2B71CC] disabled:opacity-60"
            >
              {isSavingProfile ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* Password card */}
      <div className="rounded-2xl border border-[#DBE6EB] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEEFE1]">
            <KeyRound className="h-4 w-4 text-[#F68D2A]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#111417]">Change Password</h2>
            <p className="text-xs text-[#77878F]">
              Changing your password signs out other active sessions
            </p>
          </div>
        </div>

        <form onSubmit={handlePwSubmit} noValidate className="space-y-4">
          {pwError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#F2C1CA] bg-[#F9E2E6] px-3.5 py-2.5 text-xs font-medium text-[#91182D]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D02241]" />
              <span>{pwError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="currentPassword"
                className="mb-1.5 block text-xs font-semibold text-[#262D30]"
              >
                Current Password
              </label>
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                value={pwForm.currentPassword}
                onChange={handlePwChange}
                disabled={isSavingPw}
                className={INPUT_CLASS}
              />
              {pwErrors.currentPassword && (
                <p className="mt-1 text-[11px] font-medium text-[#D02241]">
                  {pwErrors.currentPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className="mb-1.5 block text-xs font-semibold text-[#262D30]"
              >
                New Password
              </label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                value={pwForm.newPassword}
                onChange={handlePwChange}
                disabled={isSavingPw}
                className={INPUT_CLASS}
              />
              {pwErrors.newPassword && (
                <p className="mt-1 text-[11px] font-medium text-[#D02241]">
                  {pwErrors.newPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-xs font-semibold text-[#262D30]"
              >
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={pwForm.confirmPassword}
                onChange={handlePwChange}
                disabled={isSavingPw}
                className={INPUT_CLASS}
              />
              {pwErrors.confirmPassword && (
                <p className="mt-1 text-[11px] font-medium text-[#D02241]">
                  {pwErrors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={isSavingPw}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B2124] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#111417] disabled:opacity-60"
            >
              {isSavingPw && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
