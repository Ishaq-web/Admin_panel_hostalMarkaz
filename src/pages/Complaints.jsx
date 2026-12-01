import { useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import PaginationFooter from '../components/common/PaginationFooter'
import StatusBadge from '../components/common/StatusBadge'
import {
  ADMIN_HOSTEL,
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUS_OPTIONS,
  PAGE_SIZE,
} from '../constants/adminConfig'
import {
  COMPLAINTS_STORAGE_KEY,
  EMPTY_COMPLAINT_FORM,
  SEED_COMPLAINTS,
} from '../data/complaints'
import { useLocalCollection } from '../hooks/useLocalCollection'
import {
  formatDate,
  getComplaintStats,
  normalizeComplaintPayload,
  validateComplaintForm,
} from '../services/complaintService'
import { loadStudentsForAdmin } from '../services/paymentService'

const inputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none focus:border-[#00265C]'

function Field({ label, error, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-[8px] block text-[13px] font-semibold text-[#121212]">{label}</label>
      {children}
      {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
    </div>
  )
}

export default function Complaints() {
  const {
    items: complaints,
    toast,
    submitting,
    setSubmitting,
    clearToast,
    addItem,
    updateItem,
    removeItem,
  } = useLocalCollection(COMPLAINTS_STORAGE_KEY, SEED_COMPLAINTS)

  const [students, setStudents] = useState(() => loadStudentsForAdmin())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Status')
  const [priorityFilter, setPriorityFilter] = useState('Priority')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('add')
  const [selected, setSelected] = useState(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_COMPLAINT_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const sync = () => setStudents(loadStudentsForAdmin())
    window.addEventListener('hostel-markaz-students-updated', sync)
    return () => window.removeEventListener('hostel-markaz-students-updated', sync)
  }, [])

  useEffect(() => {
    if (!formOpen) return
    setErrors({})
    if (formMode === 'edit' && selected) {
      setForm({
        studentId: selected.studentId,
        category: selected.category,
        description: selected.description,
        priority: selected.priority,
        status: selected.status,
      })
    } else {
      setForm({ ...EMPTY_COMPLAINT_FORM })
    }
  }, [formOpen, formMode, selected])

  const stats = useMemo(() => getComplaintStats(complaints), [complaints])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return complaints.filter((c) => {
      const matchesSearch =
        !q ||
        c.studentName.toLowerCase().includes(q) ||
        c.complaintCode.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'Status' || c.status === statusFilter
      const matchesPriority = priorityFilter === 'Priority' || c.priority === priorityFilter
      return matchesSearch && matchesStatus && matchesPriority
    })
  }, [complaints, search, statusFilter, priorityFilter])

  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)))
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validateComplaintForm(form)
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    const student = students.find((s) => s.id === form.studentId)
    setSubmitting(true)
    try {
      const payload = normalizeComplaintPayload(form, {
        existing: formMode === 'edit' ? selected : null,
        complaints,
        student,
      })
      if (formMode === 'edit' && selected) updateItem(selected.id, payload)
      else addItem(payload)
      setFormOpen(false)
      setSelected(null)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="mb-[20px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
            Complaints
          </h1>
          <p className="mt-[10px] text-[13px] text-[#667085]">
            Track and resolve student complaints for {ADMIN_HOSTEL.name}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormMode('add')
            setSelected(null)
            setFormOpen(true)
          }}
          className="inline-flex h-[42px] items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] hover:bg-[#001F4D]"
        >
          + Add Complaint
        </button>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Complaints" value={stats.total} change="+05%" icon="message" iconBg="#00265C" />
        <MetricCard title="Pending" value={stats.pending} change="+04%" icon="inactive" iconBg="#FF9800" />
        <MetricCard title="In Progress" value={stats.inProgress} change="+07%" icon="receipt" iconBg="#7894C8" />
        <MetricCard title="Resolved" value={stats.resolved} change="+12%" icon="active" iconBg="#4CAF7A" />
      </div>

      <div className="mt-[22px] font-syne">
        <div className="mb-[14px] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bricolage text-[32px] font-medium text-[#121212]">Complaint List</h2>
          <div className="flex flex-wrap gap-[10px]">
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search"
              className="h-[38px] rounded-full border border-[#E6EAF0] bg-[#FCFCFC] px-[16px] text-[13px] outline-none focus:border-[#00265C] sm:w-[180px]"
            />
            <CustomSelect value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1) }} options={['Status', ...COMPLAINT_STATUS_OPTIONS]} />
            <CustomSelect value={priorityFilter} onChange={(v) => { setPriorityFilter(v); setPage(1) }} options={['Priority', ...COMPLAINT_PRIORITIES]} />
          </div>
        </div>

        <section className="overflow-hidden rounded-[24px] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <div className="overflow-x-auto px-[18px] pt-[18px] pb-[10px]">
            <div className="mb-[10px] hidden min-w-[980px] grid-cols-[1fr_1.3fr_1fr_1.6fr_0.8fr_0.9fr_0.9fr_0.85fr] gap-3 px-[16px] md:grid">
              {['ID', 'Student', 'Category', 'Description', 'Priority', 'Date', 'Status', 'Action'].map((label) => (
                <span key={label} className={`text-[12px] font-medium text-[#98A2B3] ${label === 'Action' ? 'text-right' : ''}`}>{label}</span>
              ))}
            </div>
            <div className="flex min-w-[980px] flex-col gap-[10px]">
              {paged.map((complaint) => (
                <div key={complaint.id} className="grid grid-cols-[1fr_1.3fr_1fr_1.6fr_0.8fr_0.9fr_0.9fr_0.85fr] items-center gap-3 rounded-[14px] border border-[#E8EAF0] px-[16px] py-[14px]">
                  <span className="font-sans text-[13px] font-medium text-[#121212]">{complaint.complaintCode}</span>
                  <span className="truncate text-[13px] font-medium text-[#121212]">{complaint.studentName}</span>
                  <span className="text-[13px] text-[#121212]">{complaint.category}</span>
                  <span className="truncate text-[13px] text-[#121212]">{complaint.description}</span>
                  <StatusBadge status={complaint.priority} />
                  <span className="font-sans text-[13px] text-[#121212]">{formatDate(complaint.submittedAt)}</span>
                  <StatusBadge status={complaint.status} />
                  <div className="flex justify-end gap-[8px]">
                    <button type="button" onClick={() => { setSelected(complaint); setDetailsOpen(true) }} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"><Eye size={15} strokeWidth={1.8} /></button>
                    <button type="button" onClick={() => { setSelected(complaint); setFormMode('edit'); setFormOpen(true) }} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"><Pencil size={15} strokeWidth={1.8} /></button>
                    <button type="button" onClick={() => { setSelected(complaint); setDeleteOpen(true) }} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#F04438] hover:text-[#F04438]"><Trash2 size={15} strokeWidth={1.8} /></button>
                  </div>
                </div>
              ))}
              {paged.length === 0 && <div className="rounded-[14px] border border-dashed border-[#E8EAF0] px-[16px] py-[28px] text-center text-[13px] text-[#98A2B3]">No complaints found</div>}
            </div>
          </div>
          <PaginationFooter totalCount={filtered.length} page={currentPage} pageSize={PAGE_SIZE} onPageChange={setPage} />
        </section>
      </div>

      {formOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/45 px-[16px] py-[24px]" onClick={() => !submitting && setFormOpen(false)}>
          <div className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-[28px] bg-white px-[28px] pt-[26px] pb-[24px] font-syne shadow-[0_24px_60px_rgba(16,24,40,0.2)]" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-[22px] font-bold text-[#121212]">{formMode === 'edit' ? 'Edit Complaint' : 'Add Complaint'}</h2>
            <p className="mt-[8px] text-[13px] text-[#667085]">Submit or update a hostel complaint record.</p>
            <form className="mt-[20px] flex flex-col gap-[14px]" onSubmit={handleSubmit}>
              <Field label="Student" error={errors.studentId}>
                <CustomSelect
                  value={form.studentId}
                  onChange={(v) => setForm((prev) => ({ ...prev, studentId: v }))}
                  options={students.map((s) => ({ value: s.id, label: `${s.fullName} (${s.studentId})` }))}
                  size="lg"
                  fullWidth
                  searchable
                  placeholder="Select student"
                />
              </Field>
              <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
                <Field label="Category" error={errors.category}>
                  <CustomSelect value={form.category} onChange={(v) => setForm((prev) => ({ ...prev, category: v }))} options={COMPLAINT_CATEGORIES} size="lg" fullWidth />
                </Field>
                <Field label="Priority" error={errors.priority}>
                  <CustomSelect value={form.priority} onChange={(v) => setForm((prev) => ({ ...prev, priority: v }))} options={COMPLAINT_PRIORITIES} size="lg" fullWidth />
                </Field>
              </div>
              <Field label="Status" error={errors.status}>
                <CustomSelect value={form.status} onChange={(v) => setForm((prev) => ({ ...prev, status: v }))} options={COMPLAINT_STATUS_OPTIONS} size="lg" fullWidth />
              </Field>
              <Field label="Description" error={errors.description}>
                <textarea rows={4} value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} className="w-full resize-none rounded-[16px] border border-[#D0D5DD] px-[16px] py-[14px] text-[13px] outline-none focus:border-[#00265C]" />
              </Field>
              <div className="mt-[8px] grid grid-cols-2 gap-[12px]">
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold">Cancel</button>
                <button type="submit" disabled={submitting} className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white disabled:opacity-60">{submitting ? 'Saving...' : formMode === 'edit' ? 'Save Changes' : 'Add Complaint'}</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {detailsOpen && selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/45 px-[16px] py-[24px]" onClick={() => setDetailsOpen(false)}>
          <div className="w-full max-w-[560px] rounded-[28px] bg-white px-[28px] pt-[26px] pb-[24px] font-syne shadow-[0_24px_60px_rgba(16,24,40,0.2)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[22px] font-bold text-[#121212]">Complaint Details</h2>
                <p className="mt-[8px] text-[13px] text-[#667085]">ID: <span className="font-semibold text-[#121212]">{selected.complaintCode}</span></p>
              </div>
              <StatusBadge status={selected.status} />
            </div>
            <div className="mt-[20px] grid grid-cols-1 gap-[18px] rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px] sm:grid-cols-2">
              {[
                ['Student', selected.studentName],
                ['Room', selected.roomNumber || '—'],
                ['Category', selected.category],
                ['Priority', selected.priority],
                ['Submitted', formatDate(selected.submittedAt)],
                ['Updated', formatDate(selected.updatedAt)],
              ].map(([label, value]) => (
                <div key={label}><p className="text-[12px] text-[#98A2B3]">{label}</p><p className="mt-[8px] text-[14px] font-semibold text-[#121212]">{value}</p></div>
              ))}
              <div className="sm:col-span-2">
                <p className="text-[12px] text-[#98A2B3]">Description</p>
                <p className="mt-[8px] text-[14px] font-semibold text-[#121212]">{selected.description}</p>
              </div>
            </div>
            <div className="mt-[22px] grid grid-cols-2 gap-[12px]">
              <button type="button" onClick={() => setDetailsOpen(false)} className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold">Close</button>
              <button type="button" onClick={() => { setDetailsOpen(false); setFormMode('edit'); setFormOpen(true) }} className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white">Edit Complaint</button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={deleteOpen}
        title="Delete Complaint?"
        description={selected ? `Delete complaint ${selected.complaintCode}?` : ''}
        confirmLabel="Delete Complaint"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => { removeItem(selected.id); setDeleteOpen(false); setSelected(null) }}
      />
      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
