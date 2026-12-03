import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { Eye, Pencil, Printer, Trash2 } from 'lucide-react'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import PaginationFooter from '../components/common/PaginationFooter'
import StatusBadge from '../components/common/StatusBadge'
import { printPaymentReceipt } from '../components/payments/PaymentDetails'
import {
  ADMIN_HOSTEL,
  PAGE_SIZE,
  PAYMENT_METHODS,
  PAYMENT_STATUS_OPTIONS,
} from '../constants/adminConfig'
import { APP_ROUTES } from '../constants/navigation'
import { PAYMENTS_STORAGE_KEY, SEED_PAYMENTS } from '../data/payments'
import { useLocalCollection } from '../hooks/useLocalCollection'
import {
  formatCurrency,
  formatDate,
  getPaymentStats,
  loadStudentsForAdmin,
  reconcilePaymentChange,
} from '../services/paymentService'
import { monthOverMonthChange, sumMonthOverMonth } from '../utils/stats'

export default function Payments() {
  const navigate = useNavigate()
  const { search: headerSearch = '' } = useOutletContext() || {}
  const {
    items: payments,
    toast,
    clearToast,
    removeItem,
  } = useLocalCollection(PAYMENTS_STORAGE_KEY, SEED_PAYMENTS)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Status')
  const [methodFilter, setMethodFilter] = useState('Method')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    setSearch(headerSearch)
    setPage(1)
  }, [headerSearch])

  const stats = useMemo(() => getPaymentStats(payments), [payments])
  const metricChanges = useMemo(
    () => ({
      total: monthOverMonthChange(payments, () => true, (p) => p.paymentDate || p.createdAt),
      paid: monthOverMonthChange(payments, (p) => p.status === 'Paid', (p) => p.paymentDate || p.createdAt),
      pending: monthOverMonthChange(payments, (p) => p.status === 'Pending', (p) => p.paymentDate || p.createdAt),
      collected: sumMonthOverMonth(payments.filter((p) => p.status === 'Paid')),
    }),
    [payments],
  )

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

  return (
    <>
      <div className="mb-[20px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">Payments</h1>
          <p className="mt-[10px] text-[13px] text-[#667085]">Track fee collections for {ADMIN_HOSTEL.name}.</p>
        </div>
        <Link
          to={APP_ROUTES.paymentNew}
          className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] hover:bg-[#001F4D]"
        >
          + Add Payment
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Payments" value={stats.total} change={metricChanges.total} icon="wallet" iconBg="#00265C" />
        <MetricCard title="Paid Records" value={stats.paid} change={metricChanges.paid} icon="active" iconBg="#4CAF7A" />
        <MetricCard title="Pending" value={stats.pending} change={metricChanges.pending} icon="receipt" iconBg="#FF9800" />
        <MetricCard title="Collected" value={formatCurrency(stats.totalAmount)} change={metricChanges.collected} icon="wallet" iconBg="#7894C8" />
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
            <div className="mb-[10px] hidden min-w-[980px] grid-cols-[1fr_1.4fr_0.8fr_1fr_1fr_1fr_0.85fr_1.05fr] gap-x-3 px-[16px] md:grid">
              {['ID', 'Student', 'Room', 'Amount', 'Date', 'Method', 'Status', 'Action'].map((label) => (
                <span key={label} className={`min-w-0 text-[12px] font-bold tracking-[-0.01em] text-[#667085] ${label === 'Action' ? 'text-right' : ''}`}>{label}</span>
              ))}
            </div>
            <div className="flex min-w-[980px] flex-col gap-[10px]">
              {paged.map((payment) => (
                <div key={payment.id} className="grid min-w-[980px] grid-cols-[1fr_1.4fr_0.8fr_1fr_1fr_1fr_0.85fr_1.05fr] items-center gap-x-3 rounded-[14px] border border-[#E8EAF0] px-[16px] py-[14px]">
                  <span className="min-w-0 truncate font-sans text-[13px] font-medium text-[#121212]">{payment.paymentCode}</span>
                  <span className="min-w-0 truncate text-[13px] font-medium text-[#121212]">{payment.studentName}</span>
                  <span className="min-w-0 truncate text-[13px] text-[#121212]">{payment.roomNumber || '—'}</span>
                  <span className="min-w-0 truncate font-sans text-[13px] text-[#121212]">{formatCurrency(payment.amount)}</span>
                  <span className="min-w-0 truncate font-sans text-[13px] text-[#121212]">{formatDate(payment.paymentDate)}</span>
                  <span className="min-w-0 truncate text-[13px] text-[#121212]">{payment.method}</span>
                  <div className="min-w-0 justify-self-start"><StatusBadge status={payment.status} /></div>
                  <div className="flex min-w-0 justify-end gap-[8px]">
                    <button type="button" onClick={() => navigate(APP_ROUTES.paymentDetails(payment.id))} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"><Eye size={15} strokeWidth={1.8} /></button>
                    <button type="button" onClick={() => printPaymentReceipt(payment)} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"><Printer size={15} strokeWidth={1.8} /></button>
                    <button type="button" onClick={() => navigate(APP_ROUTES.paymentEdit(payment.id))} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"><Pencil size={15} strokeWidth={1.8} /></button>
                    <button type="button" onClick={() => setDeleteTarget(payment)} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#F04438] hover:text-[#F04438]"><Trash2 size={15} strokeWidth={1.8} /></button>
                  </div>
                </div>
              ))}
              {paged.length === 0 && <div className="rounded-[14px] border border-dashed border-[#E8EAF0] px-[16px] py-[28px] text-center text-[13px] text-[#98A2B3]">No payments found</div>}
            </div>
          </div>
          <PaginationFooter totalCount={filtered.length} page={currentPage} pageSize={PAGE_SIZE} onPageChange={setPage} />
        </section>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Payment?"
        description={deleteTarget ? `Delete payment ${deleteTarget.paymentCode} for ${deleteTarget.studentName}?` : ''}
        confirmLabel="Delete Payment"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          reconcilePaymentChange(deleteTarget)
          removeItem(deleteTarget.id)
          loadStudentsForAdmin()
          setDeleteTarget(null)
        }}
      />
      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}