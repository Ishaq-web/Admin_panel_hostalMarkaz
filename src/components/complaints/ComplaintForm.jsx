import { useEffect, useState } from 'react'
import CustomSelect from '../common/CustomSelect'
import PageBackHeader from '../common/PageBackHeader'
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUS_OPTIONS,
} from '../../constants/adminConfig'
import { EMPTY_COMPLAINT_FORM } from '../../data/complaints'

function Field({ label, error, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-[8px] block text-[13px] font-semibold text-[#121212]">{label}</label>
      {children}
      {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
    </div>
  )
}

export default function ComplaintForm({
  open = true,
  asPage = false,
  mode = 'add',
  initial = null,
  students = [],
  submitting = false,
  backTo,
  onCancel,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_COMPLAINT_FORM)
  const [errors, setErrors] = useState({})
  const active = asPage || open

  useEffect(() => {
    if (!active) return
    setErrors({})
    if (mode === 'edit' && initial) {
      setForm({
        studentId: initial.studentId,
        category: initial.category,
        description: initial.description,
        priority: initial.priority,
        status: initial.status,
      })
    } else {
      setForm({ ...EMPTY_COMPLAINT_FORM })
    }
  }, [active, mode, initial])

  if (!active) return null

  const title = mode === 'edit' ? 'Edit Complaint' : 'Add Complaint'
  const description = 'Submit or update a hostel complaint record.'

  const body = (
    <>
      <PageBackHeader title={title} backTo={backTo} onBack={onCancel} />
      <p className="mt-[-8px] mb-[8px] text-[13px] text-[#667085]">{description}</p>
      <form
        className="mt-[20px] flex flex-col gap-[14px]"
        onSubmit={(e) => {
          e.preventDefault()
          if (submitting) return
          const result = onSubmit(form)
          if (result && !result.ok) setErrors(result.errors || {})
        }}
      >
        <Field label="Student" error={errors.studentId}>
          <CustomSelect
            value={form.studentId}
            onChange={(v) => {
              setForm((prev) => ({ ...prev, studentId: v }))
              setErrors((prev) => ({ ...prev, studentId: '' }))
            }}
            options={students.map((s) => ({ value: s.id, label: `${s.fullName} (${s.studentId})` }))}
            size="lg"
            fullWidth
            searchable
            placeholder="Select student"
          />
        </Field>
        <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
          <Field label="Category" error={errors.category}>
            <CustomSelect
              value={form.category}
              onChange={(v) => setForm((prev) => ({ ...prev, category: v }))}
              options={COMPLAINT_CATEGORIES}
              size="lg"
              fullWidth
            />
          </Field>
          <Field label="Priority" error={errors.priority}>
            <CustomSelect
              value={form.priority}
              onChange={(v) => setForm((prev) => ({ ...prev, priority: v }))}
              options={COMPLAINT_PRIORITIES}
              size="lg"
              fullWidth
            />
          </Field>
        </div>
        <Field label="Status" error={errors.status}>
          <CustomSelect
            value={form.status}
            onChange={(v) => setForm((prev) => ({ ...prev, status: v }))}
            options={COMPLAINT_STATUS_OPTIONS}
            size="lg"
            fullWidth
          />
        </Field>
        <Field label="Description" error={errors.description}>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            className="w-full resize-none rounded-[16px] border border-[#D0D5DD] px-[16px] py-[14px] text-[13px] outline-none focus:border-[#00265C]"
          />
        </Field>
        <div className="mt-[8px] grid grid-cols-2 gap-[12px]">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold disabled:opacity-60"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white disabled:opacity-60"
          >
            {submitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Add Complaint'}
          </button>
        </div>
      </form>
    </>
  )

  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      {body}
    </div>
  )
}