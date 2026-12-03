import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import CustomSelect from '../common/CustomSelect'
import PageBackHeader from '../common/PageBackHeader'
import { ADMIN_HOSTEL } from '../../constants/adminConfig'
import { APP_ROUTES } from '../../constants/navigation'
import {
  ACCOMMODATION_TYPES,
  GENDER_OPTIONS,
  RELATIONSHIP_OPTIONS,
  STUDENT_STATUS_OPTIONS,
} from '../../data/hostelsRooms'
import { EMPTY_STUDENT_FORM, studentToFormValues } from '../../data/students'
import {
  calculateRemainingBalance,
  deriveFeeStatus,
  getAvailableBeds,
  getAvailableRooms,
} from '../../services/studentService'

const SECTIONS = [
  { id: 'personal', label: 'Personal' },
  { id: 'guardian', label: 'Guardian' },
  { id: 'academic', label: 'Academic' },
  { id: 'hostel', label: 'Hostel' },
  { id: 'fee', label: 'Fee' },
  { id: 'additional', label: 'More' },
]

const inputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#00265C]'

const textareaClass =
  'w-full resize-none rounded-[16px] border border-[#D0D5DD] bg-white px-[16px] py-[14px] text-[13px] leading-[1.5] text-[#121212] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#00265C]'

function Field({ label, error, optional, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-[8px] flex items-center gap-[6px] text-[13px] font-semibold text-[#121212]">
        {label}
        {optional ? (
          <span className="text-[11px] font-medium text-[#98A2B3]">(optional)</span>
        ) : null}
      </label>
      {children}
      {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
    </div>
  )
}

export default function StudentForm({
  open = true,
  asPage = false,
  mode = 'add',
  initialStudent = null,
  students = [],
  submitting = false,
  backTo,
  onCancel,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_STUDENT_FORM)
  const [errors, setErrors] = useState({})
  const [section, setSection] = useState('personal')
  const [showPassword, setShowPassword] = useState(false)
  const active = asPage || open

  useEffect(() => {
    if (!active) return
    setErrors({})
    setSection('personal')
    if (mode === 'edit') {
      setForm(studentToFormValues(initialStudent))
    } else {
      setForm({ ...EMPTY_STUDENT_FORM, hostelId: ADMIN_HOSTEL.id })
    }
  }, [active, mode, initialStudent])

  const excludeId = mode === 'edit' ? initialStudent?.id : null

  const availableRooms = useMemo(
    () => getAvailableRooms(students, form.hostelId, excludeId),
    [students, form.hostelId, excludeId],
  )

  const availableBeds = useMemo(() => {
    const beds = getAvailableBeds(students, form.hostelId, form.roomNumber, excludeId)
    if (
      mode === 'edit' &&
      initialStudent &&
      form.hostelId === initialStudent.hostelId &&
      form.roomNumber === initialStudent.roomNumber &&
      initialStudent.bedNumber &&
      !beds.includes(initialStudent.bedNumber)
    ) {
      return [initialStudent.bedNumber, ...beds]
    }
    return beds
  }, [students, form.hostelId, form.roomNumber, excludeId, mode, initialStudent])

  useEffect(() => {
    if (!open) return
    const remaining = calculateRemainingBalance(
      form.monthlyFee,
      form.securityDeposit,
      form.initialPayment,
    )
    const feeStatus = deriveFeeStatus({
      remainingBalance: remaining,
      paymentDueDate: form.paymentDueDate,
      initialPayment: form.initialPayment,
    })

    setForm((prev) => {
      if (
        String(prev.remainingBalance) === String(remaining) &&
        prev.feeStatus === feeStatus
      ) {
        return prev
      }
      return { ...prev, remainingBalance: remaining, feeStatus }
    })
  }, [
    open,
    form.monthlyFee,
    form.securityDeposit,
    form.initialPayment,
    form.paymentDueDate,
  ])

  if (!open) return null

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'hostelId') {
        next.roomNumber = ''
        next.bedNumber = ''
      }
      if (key === 'roomNumber') {
        next.bedNumber = ''
      }
      return next
    })
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const handleProfileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, profilePicture: 'Please select an image file' }))
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, profilePicture: 'Image must be under 2MB' }))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      updateField('profilePicture', String(reader.result || ''))
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (submitting) return
    const result = onSubmit(form)
    if (result && !result.ok && result.errors) {
      setErrors(result.errors)
      const firstKey = Object.keys(result.errors)[0]
      const sectionMap = {
        fullName: 'personal',
        fatherName: 'personal',
        gender: 'personal',
        email: 'personal',
        phone: 'personal',
        password: 'personal',
        city: 'personal',
        guardianName: 'guardian',
        guardianPhone: 'guardian',
        institution: 'academic',
        hostelId: 'hostel',
        roomNumber: 'hostel',
        bedNumber: 'hostel',
        admissionDate: 'hostel',
        monthlyFee: 'fee',
        securityDeposit: 'fee',
        initialPayment: 'fee',
        status: 'additional',
      }
      if (sectionMap[firstKey]) setSection(sectionMap[firstKey])
    }
  }

  const roomOptions = availableRooms.map((room) => ({
    value: room.number,
    label: `${room.number} (${room.availableBedCount} beds free)`,
  }))

  if (
    mode === 'edit' &&
    initialStudent?.roomNumber &&
    form.hostelId === initialStudent.hostelId &&
    !roomOptions.some((r) => r.value === initialStudent.roomNumber)
  ) {
    roomOptions.unshift({
      value: initialStudent.roomNumber,
      label: `${initialStudent.roomNumber} (current)`,
    })
  }

  if (!active) return null

  const title = mode === 'edit' ? 'Edit Student' : 'Add New Student'
  const description =
    mode === 'edit'
      ? 'Update student information and save your changes.'
      : 'Fill in the student details to add them to the list.'

  const body = (
    <>
      <PageBackHeader title={title} backTo={backTo} onBack={onCancel} />
      <nav
        aria-label="Breadcrumb"
        className="-mt-[10px] mb-[10px] flex flex-wrap items-center gap-[6px] text-[12px] text-[#98A2B3]"
      >
        <Link to={APP_ROUTES.dashboard} className="transition-colors hover:text-[#00265C]">
          Dashboard
        </Link>
        <span>/</span>
        <Link
          to={backTo || APP_ROUTES.students}
          className="transition-colors hover:text-[#00265C]"
        >
          Students
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#667085]">
          {mode === 'edit' ? 'Edit Student' : 'Add Student'}
        </span>
      </nav>
      <p className="mb-[8px] text-[13px] text-[#667085]">{description}</p>

        <div className="mt-[18px] flex gap-[8px] overflow-x-auto pb-[2px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`shrink-0 rounded-full px-[14px] py-[8px] text-[12px] font-semibold transition-colors ${
                section === item.id
                  ? 'bg-[#00265C] text-white'
                  : 'border border-[#E6EAF0] bg-white text-[#667085] hover:border-[#00265C]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <form className="mt-[20px] flex flex-col gap-[14px]" onSubmit={handleSubmit}>
          {section === 'personal' ? (
            <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
              <Field label="Profile Picture" optional error={errors.profilePicture}>
                <div className="flex items-center gap-[12px]">
                  <span className="flex h-[46px] w-[46px] items-center justify-center overflow-hidden rounded-full bg-[#00265C] text-[12px] font-semibold text-white">
                    {form.profilePicture ? (
                      <img
                        src={form.profilePicture}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      'HM'
                    )}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfileChange}
                    className="block w-full text-[12px] text-[#667085] file:mr-[10px] file:rounded-full file:border-0 file:bg-[#F3F4F6] file:px-[14px] file:py-[8px] file:text-[12px] file:font-semibold file:text-[#344054]"
                  />
                </div>
              </Field>
              <Field label="Full Name" error={errors.fullName}>
                <input
                  className={inputClass}
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Ahmed Khan"
                />
              </Field>
              <Field label="Father Name" error={errors.fatherName}>
                <input
                  className={inputClass}
                  value={form.fatherName}
                  onChange={(e) => updateField('fatherName', e.target.value)}
                  placeholder="Imran Khan"
                />
              </Field>
              <Field label="Gender" error={errors.gender}>
                <CustomSelect
                  value={form.gender}
                  onChange={(value) => updateField('gender', value)}
                  options={GENDER_OPTIONS}
                  size="lg"
                  fullWidth
                  placeholder="Select gender"
                />
              </Field>
              <Field label="Date of Birth" optional>
                <input
                  type="date"
                  className={inputClass}
                  value={form.dateOfBirth}
                  onChange={(e) => updateField('dateOfBirth', e.target.value)}
                />
              </Field>
              <Field label="CNIC / B-Form" optional>
                <input
                  className={inputClass}
                  value={form.cnic}
                  onChange={(e) => updateField('cnic', e.target.value)}
                  placeholder="xxxxx-xxxxxxx-x"
                />
              </Field>
              <Field label="Email" error={errors.email}>
                <input
                  type="email"
                  className={inputClass}
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="student@example.com"
                />
              </Field>
              <Field label="Phone" error={errors.phone}>
                <input
                  className={inputClass}
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="0300-0000000"
                />
              </Field>
              <Field
                label="Login Password"
                error={errors.password}
                optional={mode === 'edit'}
              >
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className={`${inputClass} pr-[48px]`}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder={
                      mode === 'edit'
                        ? 'Leave blank to keep current password'
                        : 'Student portal login password'
                    }
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-[14px] -translate-y-1/2 text-[#98A2B3] transition-colors hover:text-[#00265C]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} strokeWidth={1.8} /> : <Eye size={16} strokeWidth={1.8} />}
                  </button>
                </div>
              </Field>
              <Field label="Permanent Address" optional>
                <input
                  className={inputClass}
                  value={form.permanentAddress}
                  onChange={(e) => updateField('permanentAddress', e.target.value)}
                  placeholder="Street, area"
                />
              </Field>
              <Field label="City" error={errors.city}>
                <input
                  className={inputClass}
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="Peshawar"
                />
              </Field>
            </div>
          ) : null}

          {section === 'guardian' ? (
            <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
              <Field label="Guardian Name" error={errors.guardianName}>
                <input
                  className={inputClass}
                  value={form.guardianName}
                  onChange={(e) => updateField('guardianName', e.target.value)}
                />
              </Field>
              <Field label="Relationship">
                <CustomSelect
                  value={form.relationship}
                  onChange={(value) => updateField('relationship', value)}
                  options={RELATIONSHIP_OPTIONS}
                  size="lg"
                  fullWidth
                  placeholder="Select relationship"
                />
              </Field>
              <Field label="Guardian Phone" error={errors.guardianPhone}>
                <input
                  className={inputClass}
                  value={form.guardianPhone}
                  onChange={(e) => updateField('guardianPhone', e.target.value)}
                />
              </Field>
              <Field label="Alternate Contact" optional>
                <input
                  className={inputClass}
                  value={form.alternateContact}
                  onChange={(e) => updateField('alternateContact', e.target.value)}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Guardian Address" optional>
                  <textarea
                    rows={3}
                    className={textareaClass}
                    value={form.guardianAddress}
                    onChange={(e) => updateField('guardianAddress', e.target.value)}
                  />
                </Field>
              </div>
            </div>
          ) : null}

          {section === 'academic' ? (
            <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
              <Field label="Institution / University" error={errors.institution}>
                <input
                  className={inputClass}
                  value={form.institution}
                  onChange={(e) => updateField('institution', e.target.value)}
                />
              </Field>
              <Field label="Department" optional>
                <input
                  className={inputClass}
                  value={form.department}
                  onChange={(e) => updateField('department', e.target.value)}
                />
              </Field>
              <Field label="Degree / Program" optional>
                <input
                  className={inputClass}
                  value={form.degree}
                  onChange={(e) => updateField('degree', e.target.value)}
                />
              </Field>
              <Field label="Registration Number" optional>
                <input
                  className={inputClass}
                  value={form.registrationNumber}
                  onChange={(e) => updateField('registrationNumber', e.target.value)}
                />
              </Field>
              <Field label="Academic Session" optional>
                <input
                  className={inputClass}
                  value={form.academicSession}
                  onChange={(e) => updateField('academicSession', e.target.value)}
                  placeholder="2024-2028"
                />
              </Field>
            </div>
          ) : null}

          {section === 'hostel' ? (
            <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
              <Field label="Assigned Hostel" error={errors.hostelId}>
                <CustomSelect
                  value={form.hostelId || ADMIN_HOSTEL.id}
                  onChange={(value) => updateField('hostelId', value)}
                  options={[
                    {
                      value: ADMIN_HOSTEL.id,
                      label: ADMIN_HOSTEL.name,
                    },
                  ]}
                  size="lg"
                  fullWidth
                  placeholder="Select hostel"
                />
              </Field>
              <Field label="Room Number" error={errors.roomNumber}>
                <CustomSelect
                  value={form.roomNumber}
                  onChange={(value) => updateField('roomNumber', value)}
                  options={roomOptions}
                  size="lg"
                  fullWidth
                  disabled={!form.hostelId}
                  placeholder={form.hostelId ? 'Select available room' : 'Select hostel first'}
                />
              </Field>
              <Field label="Bed Number" error={errors.bedNumber}>
                <CustomSelect
                  value={form.bedNumber}
                  onChange={(value) => updateField('bedNumber', value)}
                  options={availableBeds}
                  size="lg"
                  fullWidth
                  disabled={!form.roomNumber}
                  placeholder={form.roomNumber ? 'Select available bed' : 'Select room first'}
                />
              </Field>
              <Field label="Accommodation Type">
                <CustomSelect
                  value={form.accommodationType}
                  onChange={(value) => updateField('accommodationType', value)}
                  options={ACCOMMODATION_TYPES}
                  size="lg"
                  fullWidth
                  placeholder="Select type"
                />
              </Field>
              <Field label="Admission Date" error={errors.admissionDate}>
                <input
                  type="date"
                  className={inputClass}
                  value={form.admissionDate}
                  onChange={(e) => updateField('admissionDate', e.target.value)}
                />
              </Field>
              <Field label="Expected Check-out Date" optional>
                <input
                  type="date"
                  className={inputClass}
                  value={form.expectedCheckoutDate}
                  onChange={(e) => updateField('expectedCheckoutDate', e.target.value)}
                />
              </Field>
              {form.status === 'Checked Out' ? (
                <p className="sm:col-span-2 rounded-[16px] bg-[#EEF4FF] px-[14px] py-[12px] text-[12px] text-[#344054]">
                  Checked-out students will not occupy an active bed after saving.
                </p>
              ) : null}
            </div>
          ) : null}

          {section === 'fee' ? (
            <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
              <Field label="Monthly Hostel Fee" error={errors.monthlyFee}>
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.monthlyFee}
                  onChange={(e) => updateField('monthlyFee', e.target.value)}
                  placeholder="0"
                />
              </Field>
              <Field label="Security Deposit" error={errors.securityDeposit}>
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.securityDeposit}
                  onChange={(e) => updateField('securityDeposit', e.target.value)}
                  placeholder="0"
                />
              </Field>
              <Field label="Initial Payment" error={errors.initialPayment}>
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.initialPayment}
                  onChange={(e) => updateField('initialPayment', e.target.value)}
                  placeholder="0"
                />
              </Field>
              <Field label="Remaining Balance">
                <input
                  className={`${inputClass} bg-[#F8F9FB]`}
                  value={form.remainingBalance}
                  readOnly
                />
              </Field>
              <Field label="Payment Due Date" optional>
                <input
                  type="date"
                  className={inputClass}
                  value={form.paymentDueDate}
                  onChange={(e) => updateField('paymentDueDate', e.target.value)}
                />
              </Field>
              <Field label="Fee Payment Status">
                <input className={`${inputClass} bg-[#F8F9FB]`} value={form.feeStatus} readOnly />
              </Field>
            </div>
          ) : null}

          {section === 'additional' ? (
            <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
              <Field label="Emergency Contact" optional>
                <input
                  className={inputClass}
                  value={form.emergencyContact}
                  onChange={(e) => updateField('emergencyContact', e.target.value)}
                />
              </Field>
              <Field label="Student Status" error={errors.status}>
                <CustomSelect
                  value={form.status}
                  onChange={(value) => updateField('status', value)}
                  options={STUDENT_STATUS_OPTIONS}
                  size="lg"
                  fullWidth
                  placeholder="Select status"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Medical Notes" optional>
                  <textarea
                    rows={3}
                    className={textareaClass}
                    value={form.medicalNotes}
                    onChange={(e) => updateField('medicalNotes', e.target.value)}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Special Instructions" optional>
                  <textarea
                    rows={3}
                    className={textareaClass}
                    value={form.specialInstructions}
                    onChange={(e) => updateField('specialInstructions', e.target.value)}
                  />
                </Field>
              </div>
            </div>
          ) : null}

          <div className="mt-[8px] grid grid-cols-2 gap-[12px]">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="rounded-full border border-[#121212] bg-white px-[16px] py-[12px] text-[13px] font-semibold text-[#121212] transition-colors hover:bg-[#F5F6F8] disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D] disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : mode === 'edit'
                  ? 'Save Changes'
                  : 'Save Student'}
            </button>
          </div>
        </form>
    </>
  )

  // Dedicated page only — never open as a dialogue overlay.
  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      {body}
    </div>
  )
}
