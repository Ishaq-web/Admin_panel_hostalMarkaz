import { useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Printer, Trash2 } from 'lucide-react'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import PaginationFooter from '../components/common/PaginationFooter'
import StatusBadge from '../components/common/StatusBadge'
import {
  ADMIN_HOSTEL,
  PAGE_SIZE,
  PAYMENT_METHODS,
  PAYMENT_STATUS_OPTIONS,
} from '../constants/adminConfig'
import { EMPTY_PAYMENT_FORM, PAYMENTS_STORAGE_KEY, SEED_PAYMENTS } from '../data/payments'
import { useLocalCollection } from '../hooks/useLocalCollection'
import {
  applyPaymentToStudent,
  formatCurrency,
  formatDate,
  getPaymentStats,
  loadStudentsForAdmin,
  normalizePaymentPayload,
  validatePaymentForm,
} from '../services/paymentService'

const inputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none placeholder:text-[#98A2B3] focus:border-[#00265C]'

function Field({ label, error, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-[8px] block text-[13px] font-semibold text-[#121212]">{label}</label>
      {children}
      {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
    </div>
  )
}

function PaymentFormModal({ open, mode, initial, students, submitting, onCancel, onSubmit }) {
  const [form, setForm] = useState(EMPTY_PAYMENT_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!open) return
    setErrors({})
    if (mode === 'edit' && initial) {
      setForm({
        studentId: initial.studentId,
        amount: initial.amount,
        paymentDate: initial.paymentDate,
        method: initial.method,
        referenceId: initial.referenceId || '',
        status: initial.status,
        notes: initial.notes || '',
      })
    } else {
      setForm({
        ...EMPTY_PAYMENT_FORM,
        paymentDate: new Date().toISOString().slice(0, 10),
      })
    }
  }, [open, mode, initial])

  if (!open) return null

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/45 px-[16px] py-[24px]" onClick={onCancel}>
      <div className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-[28px] bg-white px-[28px] pt-[26px] pb-[24px] font-syne shadow-[0_24px_60px_rgba(16,24,40,0.2)]" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#121212]">
          {mode === 'edit' ? 'Edit Payment' : 'Add Payment'}
        </h2>
        <p className="mt-[8px] text-[13px] text-[#667085]">Record a hostel fee payment for {ADMIN_HOSTEL.name}.</p>
        <form
          className="mt-[20px] flex flex-col gap-[14px]"
          onSubmit={(e) => {
            e.preventDefault()
            const result = onSubmit(form)
            if (result && !result.ok) setErrors(result.errors || {})
          }}
        >
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <Field label="Student" error={errors.studentId}>
              <CustomSelect
                value={form.studentId}
                onChange={(v) => update('studentId', v)}
                options={students.map((s) => ({ value: s.id, label: `${s.fullName} (${s.studentId})` }))}
                size="lg"
                fullWidth
                searchable
                placeholder="Select student"
              />
            </Field>
            <Field label="Amount" error={errors.amount}>
              <input type="number" min="0" className={inputClass} value={form.amount} onChange={(e) => update('amount', e.target.value)} />
            </Field>
            <Field label="Payment Date" error={errors.paymentDate}>
              <input type="date" className={inputClass} value={form.paymentDate} onChange={(e) => update('paymentDate', e.target.value)} />
            </Field>
            <Field label="Method" error={errors.method}>
              <CustomSelect value={form.method} onChange={(v) => update('method', v)} options={PAYMENT_METHODS} size="lg" fullWidth />
            </Field>
            <Field label="Reference ID">
              <input className={inputClass} value={form.referenceId} onChange={(e) => update('referenceId', e.target.value)} placeholder="TRX-000" />
            </Field>
            <Field label="Status" error={errors.status}>
              <CustomSelect value={form.status} onChange={(v) => update('status', v)} options={PAYMENT_STATUS_OPTIONS} size="lg" fullWidth />
            </Field>
          </div>
          <Field label="Notes">
            <textarea rows={3} value={form.notes} onChange={(e) => update('notes', e.target.value)} className="w-full resize-none rounded-[16px] border border-[#D0D5DD] px-[16px] py-[14px] text-[13px] outline-none focus:border-[#00265C]" />
          </Field>
          <div className="mt-[8px] grid grid-cols-2 gap-[12px]">
            <button type="button" onClick={onCancel} className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold">Cancel</button>
            <button type="submit" disabled={submitting} className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] disabled:opacity-60">
              {submitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Add Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Payments() {
  const {
    items: payments,
    toast,
    submitting,
    setSubmitting,
    clearToast,
    addItem,
    updateItem,
    removeItem,
  } = useLocalCollection(PAYMENTS_STORAGE_KEY, SEED_PAYMENTS)

  const [students, setStudents] = useState(() => loadStudentsForAdmin())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Status')
  const [methodFilter, setMethodFilter] = useState('Method')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('add')
  const [selected, setSelected] = useState(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => {
    const sync = () => setStudents(loadStudentsForAdmin())
    window.addEventListener('hostel-markaz-students-updated', sync)
    return () => window.removeEventListener('hostel-markaz-students-updated', sync)
  }, [])

  const stats = useMemo(() => getPaymentStats(payments), [payments])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return payments.filter((p) => {
      const matchesSearch =
        !q ||
        p.studentName.toLowerCase().includes(q) ||
        p.paymentCode.toLowerCase().includes(q) ||
        p.referenceId?.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'Status' || p.status === statusFilter
      const matchesMethod = methodFilter === 'Method' || p.method === methodFilter
      return matchesSearch && matchesStatus && matchesMethod
    })
  }, [payments, search, statusFilter, methodFilter])

  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)))
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const handleSubmit = (form) => {
    const errors = validatePaymentForm(form)
    if (Object.keys(errors).length) return { ok: false, errors }
    const student = students.find((s) => s.id === form.studentId)
    if (!student) return { ok: false, errors: { studentId: 'Student not found' } }

    setSubmitting(true)
    try {
      const payload = normalizePaymentPayload(form, {
        existing: formMode === 'edit' ? selected : null,
        payments,
        student,
      })
      if (formMode === 'edit' && selected) {
        updateItem(selected.id, payload)
      } else {
        addItem(payload)
        applyPaymentToStudent(payload.studentId, payload.amount, payload.status)
        setStudents(loadStudentsForAdmin())
      }
      setFormOpen(false)
      setSelected(null)
      return { ok: true }
    } finally {
      setSubmitting(false)
    }
  }

  const printReceipt = (payment) => {
    const win = window.open('', '_blank', 'width=720,height=900')
    if (!win) return
    win.document.write(`
      <html><head><title>Payment Receipt</title>
      <style>body{font-family:Arial;padding:32px;color:#121212}h1{margin:0;color:#00265C}.row{display:flex;justify-content:space-between;margin:8px 0;font-size:14px}.label{color:#667085}</style></head>
      <body>
        <h1>Hostel Markaz</h1>
        <p>${ADMIN_HOSTEL.name} · Payment Receipt</p>
        <hr/>
        <div class="row"><span class="label">Receipt</span><strong>${payment.paymentCode}</strong></div>
        <div class="row"><span class="label">Student</span><strong>${payment.studentName} (${payment.studentCode})</strong></div>
        <div class="row"><span class="label">Room</span><strong>${payment.roomNumber || '—'}</strong></div>
        <div class="row"><span class="label">Amount</span><strong>${formatCurrency(payment.amount)}</strong></div>
        <div class="row"><span class="label">Date</span><strong>${formatDate(payment.paymentDate)}</strong></div>
        <div class="row"><span class="label">Method</span><strong>${payment.method}</strong></div>
        <div class="row"><span class="label">Reference</span><strong>${payment.referenceId || '—'}</strong></div>
        <div class="row"><span class="label">Status</span><strong>${payment.status}</strong></div>
      </body></html>`)
    win.document.close()
    win.print()
  }

  return (
    <>
      <div className="mb-[20px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">Payments</h1>
          <p className="mt-[10px] text-[13px] text-[#667085]">Track fee collections for {ADMIN_HOSTEL.name}.</p>
        </div>
        <button type="button" onClick={() => { setFormMode('add'); setSelected(null); setFormOpen(true) }} className="inline-flex h-[42px] items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] hover:bg-[#001F4D]">
          + Add Payment
        </button>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Payments" value={stats.total} change="+11%" icon="wallet" iconBg="#00265C" />
        <MetricCard title="Paid Records" value={stats.paid} change="+09%" icon="active" iconBg="#4CAF7A" />
        <MetricCard title="Pending" value={stats.pending} change="+04%" icon="receipt" iconBg="#FF9800" />
        <MetricCard title="Collected" value={formatCurrency(stats.totalAmount).replace('PKR ', 'PKR ')} change="+15%" icon="wallet" iconBg="#7894C8" />
      </div>

      <div className="mt-[22px] font-syne">
        <div className="mb-[14px] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bricolage text-[32px] font-medium text-[#121212]">Payment Records</h2>
          <div className="flex flex-wrap gap-[10px]">
            <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Search" className="h-[38px] rounded-full border border-[#E6EAF0] bg-[#FCFCFC] px-[16px] text-[13px] outline-none focus:border-[#00265C] sm:w-[180px]" />
            <CustomSelect value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1) }} options={['Status', ...PAYMENT_STATUS_OPTIONS]} />
            <CustomSelect value={methodFilter} onChange={(v) => { setMethodFilter(v); setPage(1) }} options={['Method', ...PAYMENT_METHODS]} />
          </div>
        </div>

        <section className="overflow-hidden rounded-[24px] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <div className="overflow-x-auto px-[18px] pt-[18px] pb-[10px]">
            <div className="mb-[10px] hidden min-w-[980px] grid-cols-[1fr_1.4fr_0.8fr_1fr_1fr_1fr_0.9fr_0.95fr] gap-3 px-[16px] md:grid">
              {['ID', 'Student', 'Room', 'Amount', 'Date', 'Method', 'Status', 'Action'].map((label) => (
                <span key={label} className={`text-[12px] font-medium text-[#98A2B3] ${label === 'Action' ? 'text-right' : ''}`}>{label}</span>
              ))}
            </div>
            <div className="flex min-w-[980px] flex-col gap-[10px]">
              {paged.map((payment) => (
                <div key={payment.id} className="grid grid-cols-[1fr_1.4fr_0.8fr_1fr_1fr_1fr_0.9fr_0.95fr] items-center gap-3 rounded-[14px] border border-[#E8EAF0] px-[16px] py-[14px]">
                  <span className="font-sans text-[13px] font-medium text-[#121212]">{payment.paymentCode}</span>
                  <span className="truncate text-[13px] font-medium text-[#121212]">{payment.studentName}</span>
                  <span className="text-[13px] text-[#121212]">{payment.roomNumber || '—'}</span>
                  <span className="font-sans text-[13px] text-[#121212]">{formatCurrency(payment.amount)}</span>
                  <span className="font-sans text-[13px] text-[#121212]">{formatDate(payment.paymentDate)}</span>
                  <span className="text-[13px] text-[#121212]">{payment.method}</span>
                  <StatusBadge status={payment.status} />
                  <div className="flex justify-end gap-[8px]">
                    <button type="button" onClick={() => { setSelected(payment); setDetailsOpen(true) }} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"><Eye size={15} strokeWidth={1.8} /></button>
                    <button type="button" onClick={() => printReceipt(payment)} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"><Printer size={15} strokeWidth={1.8} /></button>
                    <button type="button" onClick={() => { setSelected(payment); setFormMode('edit'); setFormOpen(true) }} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"><Pencil size={15} strokeWidth={1.8} /></button>
                    <button type="button" onClick={() => { setSelected(payment); setDeleteOpen(true) }} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#F04438] hover:text-[#F04438]"><Trash2 size={15} strokeWidth={1.8} /></button>
                  </div>
                </div>
              ))}
              {paged.length === 0 && <div className="rounded-[14px] border border-dashed border-[#E8EAF0] px-[16px] py-[28px] text-center text-[13px] text-[#98A2B3]">No payments found</div>}
            </div>
          </div>
          <PaginationFooter totalCount={filtered.length} page={currentPage} pageSize={PAGE_SIZE} onPageChange={setPage} />
        </section>
      </div>

      <PaymentFormModal
        open={formOpen}
        mode={formMode}
        initial={selected}
        students={students.filter((s) => s.status !== 'Checked Out' || formMode === 'edit')}
        submitting={submitting}
        onCancel={() => { if (!submitting) { setFormOpen(false); setSelected(null) } }}
        onSubmit={handleSubmit}
      />

      {detailsOpen && selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/45 px-[16px] py-[24px]" onClick={() => setDetailsOpen(false)}>
          <div className="w-full max-w-[560px] rounded-[28px] bg-white px-[28px] pt-[26px] pb-[24px] font-syne shadow-[0_24px_60px_rgba(16,24,40,0.2)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[22px] font-bold text-[#121212]">Payment Details</h2>
                <p className="mt-[8px] text-[13px] text-[#667085]">ID: <span className="font-semibold text-[#121212]">{selected.paymentCode}</span></p>
              </div>
              <StatusBadge status={selected.status} />
            </div>
            <div className="mt-[20px] grid grid-cols-1 gap-[18px] rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px] sm:grid-cols-2">
              {[
                ['Student', `${selected.studentName} (${selected.studentCode})`],
                ['Room', selected.roomNumber || '—'],
                ['Amount', formatCurrency(selected.amount)],
                ['Date', formatDate(selected.paymentDate)],
                ['Method', selected.method],
                ['Reference', selected.referenceId || '—'],
                ['Notes', selected.notes || '—'],
              ].map(([label, value]) => (
                <div key={label}><p className="text-[12px] text-[#98A2B3]">{label}</p><p className="mt-[8px] text-[14px] font-semibold text-[#121212]">{value}</p></div>
              ))}
            </div>
            <div className="mt-[22px] grid grid-cols-2 gap-[12px]">
              <button type="button" onClick={() => setDetailsOpen(false)} className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold">Close</button>
              <button type="button" onClick={() => printReceipt(selected)} className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white">Print Receipt</button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={deleteOpen}
        title="Delete Payment?"
        description={selected ? `Delete payment ${selected.paymentCode} for ${selected.studentName}?` : ''}
        confirmLabel="Delete Payment"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => { removeItem(selected.id); setDeleteOpen(false); setSelected(null) }}
      />
      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
