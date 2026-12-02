import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CustomSelect from '../common/CustomSelect'
import PageBackHeader from '../common/PageBackHeader'
import PermissionsMatrix from './PermissionsMatrix'
import { ADMIN_HOSTEL } from '../../constants/adminConfig'
import { APP_ROUTES } from '../../constants/navigation'
import {
  ACCOUNT_STATUS_OPTIONS,
  EMPLOYMENT_TYPES,
  GENDER_OPTIONS,
  SALARY_CYCLES,
  STAFF_DEPARTMENTS,
  STAFF_ROLES,
  STAFF_STATUS_OPTIONS,
  getDefaultPermissionsForRole,
} from '../../constants/staffConfig'
import { EMPTY_STAFF_FORM } from '../../data/staff'
import { staffToFormValues } from '../../services/staffService'

const inputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#00265C]'

const textareaClass =
  'w-full resize-none rounded-[16px] border border-[#D0D5DD] bg-white px-[16px] py-[14px] text-[13px] leading-[1.5] text-[#121212] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#00265C]'

function Field({ label, error, optional, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-[8px] flex items-center gap-[6px] text-[13px] font-semibold text-[#121212]">
        {label}
        {optional ? <span className="text-[11px] font-medium text-[#98A2B3]">(optional)</span> : null}
      </label>
      {children}
      {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
    </div>
  )
}

function SectionTitle({ children }) {
  return <h3 className="mb-[14px] text-[13px] font-semibold tracking-[-0.01em] text-[#00265C]">{children}</h3>
}

export default function StaffForm({
  open = true,
  asPage = true,
  mode = 'add',
  initial = null,
  submitting = false,
  backTo,
  onCancel,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_STAFF_FORM)
  const [errors, setErrors] = useState({})
  const active = asPage || open

  useEffect(() => {
    if (!active) return
    setErrors({})
    if (mode === 'edit' && initial) {
      setForm(staffToFormValues(initial))
    } else {
      setForm({
        ...EMPTY_STAFF_FORM,
        joiningDate: new Date().toISOString().slice(0, 10),
        permissions: getDefaultPermissionsForRole('Warden'),
      })
    }
  }, [active, mode, initial])

  if (!active) return null

  const update = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'role') {
        next.permissions = getDefaultPermissionsForRole(value)
        if (value !== 'Custom Role') next.customRole = ''
      }
      return next
    })
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const title = mode === 'edit' ? 'Edit Staff' : 'Add New Staff'
  const description =
    mode === 'edit'
      ? 'Update staff profile, employment details, and access permissions.'
      : `Add a staff member for ${ADMIN_HOSTEL.name}.`

  const onPhotoChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 1.5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, profilePhoto: 'Image must be under 1.5MB' }))
      return
    }
    const reader = new FileReader()
    reader.onload = () => update('profilePhoto', String(reader.result || ''))
    reader.readAsDataURL(file)
  }

  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      <PageBackHeader title={title} backTo={backTo} onBack={onCancel} />
      <nav
        aria-label="Breadcrumb"
        className="-mt-[10px] mb-[10px] flex flex-wrap items-center gap-[6px] text-[12px] text-[#98A2B3]"
      >
        <Link to={APP_ROUTES.dashboard} className="hover:text-[#00265C]">
          Dashboard
        </Link>
        <span>/</span>
        <Link to={backTo || APP_ROUTES.staff} className="hover:text-[#00265C]">
          Staff
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#667085]">
          {mode === 'edit' ? 'Edit Staff' : 'Add Staff'}
        </span>
      </nav>
      <p className="mb-[8px] text-[13px] text-[#667085]">{description}</p>

      <form
        className="mt-[18px] flex flex-col gap-[18px]"
        onSubmit={(e) => {
          e.preventDefault()
          if (submitting) return
          const result = onSubmit?.(form)
          if (result && !result.ok) setErrors(result.errors || {})
        }}
      >
        <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
          <SectionTitle>Personal Information</SectionTitle>
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <Field label="Full Name" error={errors.fullName}>
              <input className={inputClass} value={form.fullName} onChange={(e) => update('fullName', e.target.value)} placeholder="Full name" />
            </Field>
            <Field label="Profile Photo" optional error={errors.profilePhoto}>
              <input type="file" accept="image/*" onChange={onPhotoChange} className="block w-full text-[12px] text-[#667085]" />
            </Field>
            <Field label="Father Name" optional>
              <input className={inputClass} value={form.fatherName} onChange={(e) => update('fatherName', e.target.value)} />
            </Field>
            <Field label="Gender" error={errors.gender}>
              <CustomSelect value={form.gender} onChange={(v) => update('gender', v)} options={GENDER_OPTIONS} size="lg" fullWidth />
            </Field>
            <Field label="Date of Birth" optional>
              <input type="date" className={inputClass} value={form.dateOfBirth} onChange={(e) => update('dateOfBirth', e.target.value)} />
            </Field>
            <Field label="CNIC" optional>
              <input className={inputClass} value={form.cnic} onChange={(e) => update('cnic', e.target.value)} placeholder="xxxxx-xxxxxxx-x" />
            </Field>
            <Field label="Phone Number" error={errors.phone}>
              <input className={inputClass} value={form.phone} onChange={(e) => update('phone', e.target.value)} />
            </Field>
            <Field label="Email Address" optional error={errors.email}>
              <input type="email" className={inputClass} value={form.email} onChange={(e) => update('email', e.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Residential Address" optional>
                <textarea rows={3} className={textareaClass} value={form.address} onChange={(e) => update('address', e.target.value)} />
              </Field>
            </div>
          </div>
        </div>

        <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
          <SectionTitle>Employment Information</SectionTitle>
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <Field label="Staff ID">
              <input className={inputClass} value={initial?.staffCode || 'Auto-generated on save'} disabled />
            </Field>
            <Field label="Designation" error={errors.designation}>
              <input className={inputClass} value={form.designation} onChange={(e) => update('designation', e.target.value)} placeholder="Hostel Manager" />
            </Field>
            <Field label="Role" error={errors.role}>
              <CustomSelect value={form.role} onChange={(v) => update('role', v)} options={STAFF_ROLES} size="lg" fullWidth />
            </Field>
            {form.role === 'Custom Role' ? (
              <Field label="Custom Role Name" error={errors.customRole}>
                <input className={inputClass} value={form.customRole} onChange={(e) => update('customRole', e.target.value)} />
              </Field>
            ) : null}
            <Field label="Department" error={errors.department}>
              <CustomSelect value={form.department} onChange={(v) => update('department', v)} options={STAFF_DEPARTMENTS} size="lg" fullWidth />
            </Field>
            <Field label="Assigned Hostel">
              <input className={inputClass} value={ADMIN_HOSTEL.name} disabled />
            </Field>
            <Field label="Joining Date" error={errors.joiningDate}>
              <input type="date" className={inputClass} value={form.joiningDate} onChange={(e) => update('joiningDate', e.target.value)} />
            </Field>
            <Field label="Employment Type" error={errors.employmentType}>
              <CustomSelect value={form.employmentType} onChange={(v) => update('employmentType', v)} options={EMPLOYMENT_TYPES} size="lg" fullWidth />
            </Field>
            <Field label="Salary" error={errors.salary}>
              <input type="number" min="0" className={inputClass} value={form.salary} onChange={(e) => update('salary', e.target.value)} />
            </Field>
            <Field label="Salary Payment Cycle" error={errors.salaryCycle}>
              <CustomSelect value={form.salaryCycle} onChange={(v) => update('salaryCycle', v)} options={SALARY_CYCLES} size="lg" fullWidth />
            </Field>
            <Field label="Employment Status" error={errors.status}>
              <CustomSelect value={form.status} onChange={(v) => update('status', v)} options={STAFF_STATUS_OPTIONS} size="lg" fullWidth />
            </Field>
          </div>
        </div>

        <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
          <SectionTitle>Account Information</SectionTitle>
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <Field label="Username or Email" error={errors.username}>
              <input className={inputClass} value={form.username} onChange={(e) => update('username', e.target.value)} />
            </Field>
            <Field label="Temporary Password" optional>
              <input
                type="password"
                className={inputClass}
                value={form.temporaryPassword}
                onChange={(e) => update('temporaryPassword', e.target.value)}
                placeholder={mode === 'edit' ? 'Leave blank to keep' : 'Optional for future login'}
              />
            </Field>
            <Field label="Account Status" error={errors.accountStatus}>
              <CustomSelect value={form.accountStatus} onChange={(v) => update('accountStatus', v)} options={ACCOUNT_STATUS_OPTIONS} size="lg" fullWidth />
            </Field>
          </div>
        </div>

        <PermissionsMatrix
          permissions={form.permissions}
          role={form.role}
          onChange={(permissions) => update('permissions', permissions)}
        />

        <div className="grid grid-cols-2 gap-[12px]">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] disabled:opacity-60"
          >
            {submitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Save Staff'}
          </button>
        </div>
      </form>
    </div>
  )
}
