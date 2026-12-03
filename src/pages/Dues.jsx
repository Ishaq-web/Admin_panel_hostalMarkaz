import { useEffect, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import PaginationFooter from '../components/common/PaginationFooter'
import StatusBadge from '../components/common/StatusBadge'
import PartialPaymentModal from '../components/dues/PartialPaymentModal'
import { ADMIN_HOSTEL, PAGE_SIZE } from '../constants/adminConfig'
import { FEE_STATUS_OPTIONS } from '../data/hostelsRooms'
import { PAYMENTS_STORAGE_KEY } from '../data/payments'
import {
  applyPaymentToStudent,
  formatCurrency,
  formatDate,
  generatePaymentCode,
  loadPaymentsFromStorage,
  loadStudentsForAdmin,
  savePaymentsToStorage,
} from '../services/paymentService'
import { monthOverMonthChange, sumMonthOverMonth } from '../utils/stats'

export default function Dues() {
  const { search: headerSearch = '' } = useOutletContext() || {}
  const [students, setStudents] = useState(() => loadStudentsForAdmin())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Fee')
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState(null)
  const [partialTarget, setPartialTarget] = useState(null)
  const [partialSubmitting, setPartialSubmitting] = useState(false)

  useEffect(() => {
    const sync = () => setStudents(loadStudentsForAdmin())
    window.addEventListener('hostel-markaz-students-updated', sync)
    window.addEventListener(`${PAYMENTS_STORAGE_KEY}-updated`, sync)
    return () => {
      window.removeEventListener('hostel-markaz-students-updated', sync)
      window.removeEventListener(`${PAYMENTS_STORAGE_KEY}-updated`, sync)
    }
  }, [])

  useEffect(() => {
    setSearch(headerSearch)
    setPage(1)
  }, [headerSearch])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  const dueRows = useMemo(
    () =>
      students
        .filter((s) => s.status !== 'Checked Out')
        .map((s) => ({
          ...s,
          isOverdue:
            s.paymentDueDate &&
            new Date(s.paymentDueDate) < new Date(new Date().toDateString()) &&
            Number(s.remainingBalance) > 0,
        })),
    [students],
  )

  const stats = useMemo(() => {
    const pending = dueRows.filter((s) => Number(s.remainingBalance) > 0)
    const overdue = dueRows.filter((s) => s.isOverdue)
    const partial = dueRows.filter((s) => s.feeStatus === 'Partial')
    const totalPending = pending.reduce((sum, s) => sum + Number(s.remainingBalance || 0), 0)
    return {
      pendingCount: pending.length,
      overdueCount: overdue.length,
      partialCount: partial.length,
      totalPending,
    }
  }, [dueRows])

  const metricChanges = useMemo(() => {
    const withBalance = dueRows.filter((s) => Number(s.remainingBalance) > 0)
    const overdueRows = dueRows.filter((s) => s.isOverdue)
    const partialRows = dueRows.filter((s) => s.feeStatus === 'Partial')
    const balanceDate = (s) => s.updatedAt || s.paymentDueDate || s.createdAt
    return {
      pending: monthOverMonthChange(withBalance, () => true, balanceDate),
      overdue: monthOverMonthChange(overdueRows, () => true, balanceDate),
      partial: monthOverMonthChange(partialRows, () => true, balanceDate),
      totalOutstanding: sumMonthOverMonth(withBalance, () => true, (s) => Number(s.remainingBalance || 0), balanceDate),
    }
  }, [dueRows])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return dueRows.filter((s) => {
      const matchesSearch =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.roomNumber?.toLowerCase().includes(q)
      const matchesStatus =
        statusFilter === 'Fee' ||
        s.feeStatus === statusFilter ||
        (statusFilter === 'Overdue' && s.isOverdue)
      return matchesSearch && matchesStatus
    })
  }, [dueRows, search, statusFilter])

  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)))
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const recordSettlement = (student, amount, note) => {
    applyPaymentToStudent(student.id, amount, 'Paid')
    const payments = loadPaymentsFromStorage()
    savePaymentsToStorage([
      {
        id: `pay-${Date.now()}`,
        paymentCode: generatePaymentCode(payments),
        studentId: student.id,
        studentName: student.fullName,
        studentCode: student.studentId,
        roomNumber: student.roomNumber || '',
        hostelId: ADMIN_HOSTEL.id,
        amount,
        paymentDate: new Date().toISOString().slice(0, 10),
        method: 'Cash',
        referenceId: `DUE-${Date.now().toString().slice(-6)}`,
        status: 'Paid',
        notes: note,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      ...payments,
    ])
    setStudents(loadStudentsForAdmin())
  }

  const markPaid = (student) => {
    const amount = Number(student.remainingBalance || 0)
    if (amount <= 0) {
      setToast({ id: Date.now(), message: 'No outstanding balance', type: 'error' })
      return
    }
    recordSettlement(student, amount, 'Cleared from dues module')
    setToast({ id: Date.now(), message: `Cleared dues for ${student.fullName}`, type: 'success' })
  }

  const openPartialDialog = (student) => {
    const remaining = Number(student.remainingBalance || 0)
    if (remaining <= 0) {
      setToast({ id: Date.now(), message: 'No outstanding balance', type: 'error' })
      return
    }
    setPartialTarget(student)
  }

  const confirmPartialPayment = (amount) => {
    if (!partialTarget) return
    const outstanding = Number(partialTarget.remainingBalance || 0)
    if (!(amount > 0) || amount > outstanding) return

    setPartialSubmitting(true)
    try {
      recordSettlement(partialTarget, amount, 'Partial settlement from dues module')
      setToast({
        id: Date.now(),
        message: `Partial payment of ${formatCurrency(amount)} recorded for ${partialTarget.fullName}`,
        type: 'success',
      })
      setPartialTarget(null)
    } finally {
      setPartialSubmitting(false)
    }
  }

  return (
    <>
      <div className="mb-[20px]">
        <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
          Dues Management
        </h1>
        <p className="mt-[10px] text-[13px] text-[#667085]">
          Monitor outstanding balances and overdue accounts for {ADMIN_HOSTEL.name}.
        </p>
      </div>

      <div className="mb-[18px] rounded-[20px] border border-[#D6E4FF] bg-[#F5F8FF] px-[18px] py-[14px] font-syne">
        <p className="text-[13px] font-semibold text-[#00265C]">Automatic fee reminders</p>
        <p className="mt-[6px] text-[13px] text-[#344054]">
          From the 1st of every month, unpaid students get a daily alert on their portal until
          their fee is marked Paid.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Pending Dues" value={stats.pendingCount} change={metricChanges.pending} icon="receipt" iconBg="#EF8580" />
        <MetricCard title="Overdue" value={stats.overdueCount} change={metricChanges.overdue} icon="inactive" iconBg="#F04438" />
        <MetricCard title="Partial Payments" value={stats.partialCount} change={metricChanges.partial} icon="wallet" iconBg="#FF9800" />
        <MetricCard title="Total Outstanding" value={formatCurrency(stats.totalPending)} change={metricChanges.totalOutstanding} icon="receipt" iconBg="#00265C" />
      </div>

      <div className="mt-[22px] font-syne">
        <div className="mb-[14px] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bricolage text-[32px] font-medium text-[#121212]">Outstanding Balances</h2>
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
            <CustomSelect
              value={statusFilter}
              onChange={(v) => {
                setStatusFilter(v)
                setPage(1)
              }}
              options={['Fee', ...FEE_STATUS_OPTIONS]}
            />
          </div>
        </div>

        <section className="overflow-hidden rounded-[24px] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <div className="overflow-x-auto px-[18px] pt-[18px] pb-[10px]">
            <div className="mb-[10px] hidden min-w-[980px] grid-cols-[1.1fr_1.4fr_0.8fr_1fr_1fr_1fr_0.85fr_1.2fr] gap-x-3 px-[16px] md:grid">
              {['ID', 'Student', 'Room', 'Monthly Fee', 'Balance', 'Due Date', 'Status', 'Action'].map(
                (label) => (
                  <span
                    key={label}
                    className={`min-w-0 text-[12px] font-bold tracking-[-0.01em] text-[#667085] ${
                      label === 'Action' ? 'text-right' : ''
                    }`}
                  >
                    {label}
                  </span>
                ),
              )}
            </div>
            <div className="flex min-w-[980px] flex-col gap-[10px]">
              {paged.map((student) => (
                <div
                  key={student.id}
                  className="grid min-w-[980px] grid-cols-[1.1fr_1.4fr_0.8fr_1fr_1fr_1fr_0.85fr_1.2fr] items-center gap-x-3 rounded-[14px] border border-[#E8EAF0] px-[16px] py-[14px]"
                >
                  <span className="min-w-0 truncate font-sans text-[13px] font-medium text-[#121212]">
                    {student.studentId}
                  </span>
                  <span className="min-w-0 truncate text-[13px] font-medium text-[#121212]">
                    {student.fullName}
                  </span>
                  <span className="min-w-0 truncate text-[13px] text-[#121212]">{student.roomNumber || '—'}</span>
                  <span className="min-w-0 truncate font-sans text-[13px] text-[#121212]">
                    {formatCurrency(student.monthlyFee)}
                  </span>
                  <span className="min-w-0 truncate font-sans text-[13px] font-semibold text-[#121212]">
                    {formatCurrency(student.remainingBalance)}
                  </span>
                  <span className="min-w-0 truncate font-sans text-[13px] text-[#121212]">
                    {formatDate(student.paymentDueDate)}
                  </span>
                  <div className="min-w-0 justify-self-start">
                    <StatusBadge status={student.isOverdue ? 'Overdue' : student.feeStatus} />
                  </div>
                  <div className="flex min-w-0 justify-end gap-[8px]">
                    <button
                      type="button"
                      disabled={Number(student.remainingBalance) <= 0}
                      onClick={() => openPartialDialog(student)}
                      className="rounded-full border border-[#E6EAF0] px-[10px] py-[7px] text-[11px] font-semibold text-[#667085] hover:border-[#00265C] hover:text-[#00265C] disabled:opacity-40"
                    >
                      Partial
                    </button>
                    <button
                      type="button"
                      disabled={Number(student.remainingBalance) <= 0}
                      onClick={() => markPaid(student)}
                      className="rounded-full bg-[#00265C] px-[10px] py-[7px] text-[11px] font-semibold text-white disabled:opacity-40"
                    >
                      Mark Paid
                    </button>
                  </div>
                </div>
              ))}
              {paged.length === 0 && (
                <div className="rounded-[14px] border border-dashed border-[#E8EAF0] px-[16px] py-[28px] text-center text-[13px] text-[#98A2B3]">
                  No outstanding dues found
                </div>
              )}
            </div>
          </div>
          <PaginationFooter
            totalCount={filtered.length}
            page={currentPage}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </section>
      </div>

      <PartialPaymentModal
        open={Boolean(partialTarget)}
        student={partialTarget}
        submitting={partialSubmitting}
        onCancel={() => {
          if (partialSubmitting) return
          setPartialTarget(null)
        }}
        onConfirm={confirmPartialPayment}
      />

      <AppToast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}
