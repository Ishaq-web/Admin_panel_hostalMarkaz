import { useEffect, useState } from 'react'
import CustomSelect from '../common/CustomSelect'
import {
  FLOOR_OPTIONS,
  ROOM_STATUS_OPTIONS,
  ROOM_TYPES,
} from '../../constants/adminConfig'
import { EMPTY_ROOM_FORM } from '../../data/rooms'

const inputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#00265C]'

function Field({ label, error, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-[8px] block text-[13px] font-semibold text-[#121212]">{label}</label>
      {children}
      {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
    </div>
  )
}

export default function RoomForm({
  open,
  mode = 'add',
  initialRoom = null,
  submitting = false,
  onCancel,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_ROOM_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!open) return
    setErrors({})
    if (mode === 'edit' && initialRoom) {
      setForm({
        number: initialRoom.number || '',
        floor: initialRoom.floor || 'Floor 1',
        type: initialRoom.type || 'Shared Room',
        capacity: initialRoom.capacity || 2,
        monthlyPrice: initialRoom.monthlyPrice ?? '',
        status: initialRoom.status || 'Available',
        notes: initialRoom.notes || '',
      })
    } else {
      setForm({ ...EMPTY_ROOM_FORM })
    }
  }, [open, mode, initialRoom])

  if (!open) return null

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (submitting) return
    const result = onSubmit(form)
    if (result && !result.ok && result.errors) setErrors(result.errors)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/45 px-[16px] py-[24px]"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-[28px] bg-white px-[28px] pt-[26px] pb-[24px] font-syne shadow-[0_24px_60px_rgba(16,24,40,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-[22px] leading-tight font-bold tracking-[-0.02em] text-[#121212]">
          {mode === 'edit' ? 'Edit Room' : 'Add New Room'}
        </h2>
        <p className="mt-[8px] text-[13px] text-[#667085]">
          {mode === 'edit'
            ? 'Update room details and availability settings.'
            : 'Add a room to your assigned hostel inventory.'}
        </p>

        <form className="mt-[20px] flex flex-col gap-[14px]" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <Field label="Room Number" error={errors.number}>
              <input
                className={inputClass}
                value={form.number}
                onChange={(e) => updateField('number', e.target.value)}
                placeholder="A-101"
              />
            </Field>
            <Field label="Floor" error={errors.floor}>
              <CustomSelect
                value={form.floor}
                onChange={(value) => updateField('floor', value)}
                options={FLOOR_OPTIONS}
                size="lg"
                fullWidth
              />
            </Field>
            <Field label="Room Type" error={errors.type}>
              <CustomSelect
                value={form.type}
                onChange={(value) => updateField('type', value)}
                options={ROOM_TYPES}
                size="lg"
                fullWidth
              />
            </Field>
            <Field label="Bed Capacity" error={errors.capacity}>
              <input
                type="number"
                min="1"
                max="8"
                className={inputClass}
                value={form.capacity}
                onChange={(e) => updateField('capacity', e.target.value)}
              />
            </Field>
            <Field label="Monthly Price" error={errors.monthlyPrice}>
              <input
                type="number"
                min="0"
                className={inputClass}
                value={form.monthlyPrice}
                onChange={(e) => updateField('monthlyPrice', e.target.value)}
              />
            </Field>
            <Field label="Room Status" error={errors.status}>
              <CustomSelect
                value={form.status}
                onChange={(value) => updateField('status', value)}
                options={ROOM_STATUS_OPTIONS}
                size="lg"
                fullWidth
              />
            </Field>
          </div>
          <Field label="Notes">
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Optional room notes"
              className="w-full resize-none rounded-[16px] border border-[#D0D5DD] bg-white px-[16px] py-[14px] text-[13px] leading-[1.5] text-[#121212] outline-none placeholder:text-[#98A2B3] focus:border-[#00265C]"
            />
          </Field>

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
              {submitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Add Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
