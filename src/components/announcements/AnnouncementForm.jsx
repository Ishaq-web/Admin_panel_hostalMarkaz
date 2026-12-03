import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CustomSelect from '../common/CustomSelect'
import PageBackHeader from '../common/PageBackHeader'
import { FLOOR_OPTIONS } from '../../constants/adminConfig'
import {
  ANNOUNCEMENT_AUDIENCES,
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_PRIORITIES,
  ANNOUNCEMENT_STATUS_OPTIONS,
} from '../../constants/announcementConfig'
import { APP_ROUTES } from '../../constants/navigation'
import { EMPTY_ANNOUNCEMENT_FORM } from '../../data/announcements'
import { announcementToFormValues } from '../../services/announcementService'

const inputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none placeholder:text-[#98A2B3] focus:border-[#00265C]'

const textareaClass =
  'w-full resize-none rounded-[16px] border border-[#D0D5DD] px-[16px] py-[14px] text-[13px] outline-none placeholder:text-[#98A2B3] focus:border-[#00265C]'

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

export default function AnnouncementForm({
  mode = 'add',
  initial = null,
  students = [],
  rooms = [],
  submitting = false,
  backTo,
  onCancel,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_ANNOUNCEMENT_FORM)
  const [errors, setErrors] = useState({})
  const [studentSearch, setStudentSearch] = useState('')

  useEffect(() => {
    setErrors({})
    setStudentSearch('')
    if (mode === 'edit' && initial) {
      setForm(announcementToFormValues(initial))
    } else {
      setForm({
        ...EMPTY_ANNOUNCEMENT_FORM,
        publishDate: new Date().toISOString().slice(0, 10),
      })
    }
  }, [mode, initial])

  const update = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'targetAudience' && value !== 'Specific Student') {
        next.specificStudentId = ''
      }
      if (key === 'targetAudience' && value !== 'Selected Students') {
        next.selectedStudentIds = []
      }
      return next
    })
    setErrors((prev) => ({ ...prev, [key]: '', specificStudentId: '', selectedStudentIds: '' }))
  }

  const toggleStudent = (id) => {
    setForm((prev) => {
      const set = new Set(prev.selectedStudentIds || [])
      if (set.has(id)) set.delete(id)
      else set.add(id)
      return { ...prev, selectedStudentIds: [...set] }
    })
    setErrors((prev) => ({ ...prev, selectedStudentIds: '' }))
  }

  const title = mode === 'edit' ? 'Edit Announcement' : 'Create Announcement'
  const roomOptions = rooms.map((r) => r.number || r).filter(Boolean)

  const submitWithStatus = (status) => {
    const result = onSubmit?.({ ...form, status })
    if (result && !result.ok) setErrors(result.errors || {})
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
        <Link to={backTo || APP_ROUTES.announcements} className="hover:text-[#00265C]">
          Announcements
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#667085]">
          {mode === 'edit' ? 'Edit' : 'Create'}
        </span>
      </nav>
      <p className="mb-[8px] text-[13px] text-[#667085]">
        Send notices to all students, or quickly target one specific student for their portal.
      </p>

      <form
        className="mt-[18px] flex flex-col gap-[14px]"
        onSubmit={(e) => {
          e.preventDefault()
          submitWithStatus(form.status || 'Draft')
        }}
      >
        <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
          <Field label="Announcement Title" error={errors.title}>
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="Enter title"
            />
          </Field>
          <Field label="Category" error={errors.category}>
            <CustomSelect
              value={form.category}
              onChange={(v) => update('category', v)}
              options={ANNOUNCEMENT_CATEGORIES}
              size="lg"
              fullWidth
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description / Message" error={errors.message}>
              <textarea
                rows={5}
                className={textareaClass}
                value={form.message}
                onChange={(e) => update('message', e.target.value)}
                placeholder="Write the announcement message..."
              />
            </Field>
          </div>
          <Field label="Target Audience" error={errors.targetAudience}>
            <CustomSelect
              value={form.targetAudience}
              onChange={(v) => update('targetAudience', v)}
              options={ANNOUNCEMENT_AUDIENCES}
              size="lg"
              fullWidth
            />
          </Field>
          <Field label="Priority" error={errors.priority}>
            <CustomSelect
              value={form.priority}
              onChange={(v) => update('priority', v)}
              options={ANNOUNCEMENT_PRIORITIES}
              size="lg"
              fullWidth
            />
          </Field>

          {form.targetAudience === 'Specific Student' ? (
            <Field label="Select Student" error={errors.specificStudentId}>
              <CustomSelect
                value={form.specificStudentId}
                onChange={(v) => update('specificStudentId', v)}
                options={students.map((s) => ({
                  value: s.id,
                  label: `${s.fullName} (${s.studentId})${s.roomNumber ? ` · ${s.roomNumber}` : ''}`,
                }))}
                size="lg"
                fullWidth
                searchable
                placeholder="Search student by name or ID"
              />
            </Field>
          ) : null}

          {form.targetAudience === 'Specific Room' ? (
            <Field label="Room" error={errors.targetRoom}>
              <CustomSelect
                value={form.targetRoom}
                onChange={(v) => update('targetRoom', v)}
                options={roomOptions}
                size="lg"
                fullWidth
                placeholder="Select room"
              />
            </Field>
          ) : null}

          {form.targetAudience === 'Specific Floor' ? (
            <Field label="Floor" error={errors.targetFloor}>
              <CustomSelect
                value={form.targetFloor}
                onChange={(v) => update('targetFloor', v)}
                options={FLOOR_OPTIONS}
                size="lg"
                fullWidth
              />
            </Field>
          ) : null}

          <Field label="Publish Date" error={errors.publishDate}>
            <input
              type="date"
              className={inputClass}
              value={form.publishDate}
              onChange={(e) => update('publishDate', e.target.value)}
            />
          </Field>
          <Field label="Expiry Date" optional error={errors.expiryDate}>
            <input
              type="date"
              className={inputClass}
              value={form.expiryDate}
              onChange={(e) => update('expiryDate', e.target.value)}
            />
          </Field>
          <Field label="Status" error={errors.status}>
            <CustomSelect
              value={form.status}
              onChange={(v) => update('status', v)}
              options={ANNOUNCEMENT_STATUS_OPTIONS}
              size="lg"
              fullWidth
            />
          </Field>
        </div>

        {form.targetAudience === 'Selected Students' ? (
          <div className="rounded-[20px] border border-[#EEF0F4] px-[16px] py-[14px]">
            <p className="mb-[10px] text-[13px] font-semibold text-[#121212]">Select Students</p>
            <input
              type="search"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Search students..."
              className="mb-[10px] h-[38px] w-full rounded-full border border-[#E6EAF0] bg-[#FCFCFC] px-[16px] text-[13px] outline-none focus:border-[#00265C]"
            />
            {errors.selectedStudentIds ? (
              <p className="mb-[8px] text-[12px] text-[#F04438]">{errors.selectedStudentIds}</p>
            ) : null}
            <div className="max-h-[180px] space-y-[8px] overflow-y-auto">
              {students.length ? (
                students
                  .filter((student) => {
                    const q = studentSearch.trim().toLowerCase()
                    if (!q) return true
                    return (
                      student.fullName?.toLowerCase().includes(q) ||
                      student.studentId?.toLowerCase().includes(q) ||
                      student.roomNumber?.toLowerCase().includes(q)
                    )
                  })
                  .map((student) => {
                    const checked = (form.selectedStudentIds || []).includes(student.id)
                    return (
                      <label
                        key={student.id}
                        className="flex cursor-pointer items-center gap-[10px] text-[13px] text-[#344054]"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStudent(student.id)}
                          className="h-[15px] w-[15px] accent-[#00265C]"
                        />
                        <span>
                          {student.fullName} ({student.studentId})
                          {student.roomNumber ? ` · ${student.roomNumber}` : ''}
                        </span>
                      </label>
                    )
                  })
              ) : (
                <p className="text-[13px] text-[#98A2B3]">No students available</p>
              )}
            </div>
          </div>
        ) : null}

        <div className="mt-[8px] grid grid-cols-1 gap-[12px] sm:grid-cols-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitWithStatus('Draft')}
            className="rounded-full border border-[#E6EAF0] px-[16px] py-[12px] text-[13px] font-semibold text-[#344054] hover:border-[#00265C] hover:text-[#00265C] disabled:opacity-60"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitWithStatus('Published')}
            className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Publish Announcement'}
          </button>
        </div>
      </form>
    </div>
  )
}
