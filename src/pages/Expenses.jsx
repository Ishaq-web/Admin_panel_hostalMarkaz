import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { Check, Eye, Pencil, Printer, Trash2, X } from 'lucide-react'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import PaginationFooter from '../components/common/PaginationFooter'
import StatusBadge from '../components/common/StatusBadge'
import { ADMIN_HOSTEL, PAGE_SIZE } from '../constants/adminConfig'
import {
  EXPENSE_APPROVAL_STATUS,
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_STATUS,
} from '../constants/expenseConfig'
import { APP_ROUTES } from '../constants/navigation'
import { EXPENSES_STORAGE_KEY, SEED_EXPENSES } from '../data/expenses'
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from '../data/settings'
import { useLocalCollection } from '../hooks/useLocalCollection'
import {
  applyExpenseDecision,
  formatCurrency,
  formatDate,
  getExpenseStats,
  resolveCategory,
} from '../services/expenseService'
import { monthOverMonthChange, sumMonthOverMonth } from '../utils/stats'

function readAdminName() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS.fullName
    return JSON.parse(raw).fullName || DEFAULT_SETTINGS.fullName
  } catch {
    return DEFAULT_SETTINGS.fullName
  }
}

export default function Expenses() {
  const navigate = useNavigate()
  const { search: headerSearch = '' } = useOutletContext() || {}
  const {
    items: expenses,
    toast,
    clearToast,
    removeItem,
    updateItem,
    showToast,
  } = useLocalCollection(EXPENSES_STORAGE_KEY, SEED_EXPENSES)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Category')
  const [paymentFilter, setPaymentFilter] = useState('Payment')
  const [approvalFilter, setApprovalFilter] = useState('Approval')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('Newest')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [approveTarget, setApproveTarget] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    setSearch(headerSearch)
    setPage(1)
  }, [headerSearch])

  const stats = useMemo(() => getExpenseStats(expenses), [expenses])
  const expenseDate = (e) => e.expenseDate || e.createdAt
  const metricChanges = useMemo(
    () => ({
      total: sumMonthOverMonth(expenses, () => true, (e) => Number(e.amount || 0), expenseDate),
      thisMonth: sumMonthOverMonth(
        expenses.filter((e) => {
          const d = new Date(e.expenseDate)
          const now = new Date()
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
        }),
        () => true,
        (e) => Number(e.amount || 0),
        expenseDate,
      ),
      pending: monthOverMonthChange(expenses, (e) => e.approvalStatus === 'Pending', expenseDate),
      approved: monthOverMonthChange(expenses, (e) => e.approvalStatus === 'Approved', expenseDate),
      rejected: monthOverMonthChange(expenses, (e) => e.approvalStatus === 'Rejected', expenseDate),
    }),
    [expenses],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let rows = expenses.filter((e) => {
      const matchesSearch =
        !q ||
        e.title?.toLowerCase().includes(q) ||
        e.expenseCode?.toLowerCase().includes(q) ||
        e.vendorName?.toLowerCase().includes(q)
      const matchesCategory =
        categoryFilter === 'Category' ||
        e.category === categoryFilter ||
        (categoryFilter === 'Other' && e.category === 'Other')
      const matchesPayment =
        paymentFilter === 'Payment' || e.paymentStatus === paymentFilter
      const matchesApproval =
        approvalFilter === 'Approval' || e.approvalStatus === approvalFilter
      const date = e.expenseDate || ''
      const matchesFrom = !dateFrom || date >= dateFrom
      const matchesTo = !dateTo || date <= dateTo
      return (
        matchesSearch &&
        matchesCategory &&
        matchesPayment &&
        matchesApproval &&
        matchesFrom &&
        matchesTo
      )
    })

    rows = [...rows].sort((a, b) => {
      if (sortBy === 'Amount High') return Number(b.amount || 0) - Number(a.amount || 0)
      if (sortBy === 'Amount Low') return Number(a.amount || 0) - Number(b.amount || 0)
      if (sortBy === 'Oldest') {
        return new Date(a.expenseDate || 0) - new Date(b.expenseDate || 0)
      }
      return new Date(b.expenseDate || 0) - new Date(a.expenseDate || 0)
    })
    return rows
  }, [expenses, search, categoryFilter, paymentFilter, approvalFilter, dateFrom, dateTo, sortBy])

  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)))
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const printList = () => {
    const win = window.open('', '_blank', 'width=960,height=800')
    if (!win) return
    const rows = filtered
      .map(
        (e) =>
          `<tr><td>${e.expenseCode}</td><td>${e.title}</td><td>${resolveCategory(e)}</td><td>${formatCurrency(e.amount)}</td><td>${formatDate(e.expenseDate)}</td><td>${e.approvalStatus}</td></tr>`,
      )
      .join('')
    win.document.write(`
      <html><head><title>Expenses Report</title>
      <style>body{font-family:Arial;padding:24px;color:#121212}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ddd;padding:8px;font-size:12px;text-align:left}</style>
      </head><body>
      <h1>Hostel Markaz — Expenses</h1>
      <p>${ADMIN_HOSTEL.name}</p>
      <table><thead><tr><th>ID</th><th>Title</th><th>Category</th><th>Amount</th><th>Date</th><th>Approval</th></tr></thead>
      <tbody>${rows}</tbody></table>
      </body></html>`)
    win.document.close()
    win.print()
  }

  return (
    <>
      <div className="mb-[20px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
            Expenses
          </h1>
          <p className="mt-[10px] text-[13px] text-[#667085]">
            Track, approve, and manage hostel expenses for {ADMIN_HOSTEL.name}.
          </p>
        </div>
        <div className="flex flex-wrap gap-[10px]">
          <button
            type="button"
            onClick={printList}
            className="inline-flex h-[42px] items-center gap-[8px] rounded-full border border-[#E6EAF0] bg-white px-[16px] text-[13px] font-semibold text-[#344054] hover:border-[#00265C] hover:text-[#00265C]"
          >
            <Printer size={15} strokeWidth={1.8} />
            Print
          </button>
          <Link
            to={APP_ROUTES.expenseNew}
            className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] hover:bg-[#001F4D]"
          >
            + Add Expense
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard title="Total Expenses" value={formatCurrency(stats.totalAmount)} change={metricChanges.total} icon="wallet" iconBg="#00265C" />
        <MetricCard title="This Month" value={formatCurrency(stats.thisMonthAmount)} change={metricChanges.thisMonth} icon="receipt" iconBg="#7894C8" />
        <MetricCard title="Pending" value={stats.pending} change={metricChanges.pending} icon="clock" iconBg="#FF9800" />
        <MetricCard title="Approved" value={stats.approved} change={metricChanges.approved} icon="active" iconBg="#4CAF7A" />
        <MetricCard title="Rejected" value={stats.rejected} change={metricChanges.rejected} icon="inactive" iconBg="#F04438" />
      </div>

      <div className="mt-[22px] font-syne">
        <div className="mb-[14px] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bricolage text-[32px] font-medium text-[#121212]">Expense Records</h2>
          <div className="flex flex-wrap gap-[10px]">
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search"
              className="h-[38px] rounded-full border border-[#E6EAF0] bg-[#FCFCFC] px-[16px] text-[13px] outline-none focus:border-[#00265C] sm:w-[160px]"
            />
            <CustomSelect
              value={categoryFilter}
              onChange={(v) => {
                setCategoryFilter(v)
                setPage(1)
              }}
              options={['Category', ...EXPENSE_CATEGORIES]}
            />
            <CustomSelect
              value={paymentFilter}
              onChange={(v) => {
                setPaymentFilter(v)
                setPage(1)
              }}
              options={['Payment', ...EXPENSE_PAYMENT_STATUS]}
            />
            <CustomSelect
              value={approvalFilter}
              onChange={(v) => {
                setApprovalFilter(v)
                setPage(1)
              }}
              options={['Approval', ...EXPENSE_APPROVAL_STATUS]}
            />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value)
                setPage(1)
              }}
              className="h-[38px] rounded-full border border-[#E6EAF0] bg-[#FCFCFC] px-[12px] text-[12px] outline-none focus:border-[#00265C]"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value)
                setPage(1)
              }}
              className="h-[38px] rounded-full border border-[#E6EAF0] bg-[#FCFCFC] px-[12px] text-[12px] outline-none focus:border-[#00265C]"
            />
            <CustomSelect
              value={sortBy}
              onChange={(v) => {
                setSortBy(v)
                setPage(1)
              }}
              options={['Newest', 'Oldest', 'Amount High', 'Amount Low']}
            />
          </div>
        </div>

        <section className="overflow-hidden rounded-[24px] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <div className="overflow-x-auto px-[18px] pt-[18px] pb-[10px]">
            <div className="mb-[10px] hidden min-w-[1280px] grid-cols-[0.9fr_1.3fr_1fr_0.9fr_0.9fr_1fr_0.85fr_0.85fr_0.9fr_1.25fr] gap-x-3 px-[16px] md:grid">
              {[
                'Expense ID',
                'Title',
                'Category',
                'Amount',
                'Date',
                'Method',
                'Payment',
                'Approval',
                'Added By',
                'Action',
              ].map((label) => (
                <span
                  key={label}
                  className={`min-w-0 text-[12px] font-bold tracking-[-0.01em] text-[#667085] ${label === 'Action' ? 'text-right' : ''}`}
                >
                  {label}
                </span>
              ))}
            </div>

            <div className="flex min-w-[1280px] flex-col gap-[10px]">
              {paged.length ? (
                paged.map((expense) => (
                  <div
                    key={expense.id}
                    className="grid min-w-[1280px] grid-cols-[0.9fr_1.3fr_1fr_0.9fr_0.9fr_1fr_0.85fr_0.85fr_0.9fr_1.25fr] items-center gap-x-3 rounded-[14px] border border-[#E8EAF0] px-[16px] py-[14px]"
                  >
                    <span className="min-w-0 truncate font-sans text-[13px] font-medium text-[#121212]">
                      {expense.expenseCode}
                    </span>
                    <span className="min-w-0 truncate text-[13px] font-semibold text-[#121212]">
                      {expense.title}
                    </span>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">
                      {resolveCategory(expense)}
                    </span>
                    <span className="min-w-0 truncate text-[13px] font-medium text-[#121212]">
                      {formatCurrency(expense.amount)}
                    </span>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">
                      {formatDate(expense.expenseDate)}
                    </span>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">{expense.paymentMethod}</span>
                    <div className="min-w-0 justify-self-start"><StatusBadge status={expense.paymentStatus} /></div>
                    <div className="min-w-0 justify-self-start"><StatusBadge status={expense.approvalStatus} /></div>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">{expense.addedBy}</span>
                    <div className="flex min-w-0 items-center justify-end gap-[6px]">
                      <button
                        type="button"
                        onClick={() => navigate(APP_ROUTES.expenseDetails(expense.id))}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"
                        aria-label="View"
                      >
                        <Eye size={15} strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(APP_ROUTES.expenseEdit(expense.id))}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"
                        aria-label="Edit"
                      >
                        <Pencil size={15} strokeWidth={1.8} />
                      </button>
                      {expense.approvalStatus !== 'Approved' ? (
                        <button
                          type="button"
                          onClick={() => setApproveTarget(expense)}
                          className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#12B76A] hover:text-[#12B76A]"
                          aria-label="Approve"
                        >
                          <Check size={15} strokeWidth={1.8} />
                        </button>
                      ) : null}
                      {expense.approvalStatus !== 'Rejected' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setRejectTarget(expense)
                            setRejectReason('')
                          }}
                          className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#F04438] hover:text-[#F04438]"
                          aria-label="Reject"
                        >
                          <X size={15} strokeWidth={1.8} />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(expense)}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#F04438] hover:text-[#F04438]"
                        aria-label="Delete"
                      >
                        <Trash2 size={15} strokeWidth={1.8} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[14px] border border-dashed border-[#E6EAF0] px-[16px] py-[36px] text-center text-[13px] text-[#98A2B3]">
                  No expenses match your filters.
                </div>
              )}
            </div>
          </div>
          <PaginationFooter
            page={currentPage}
            pageSize={PAGE_SIZE}
            totalCount={filtered.length}
            onPageChange={setPage}
          />
        </section>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Expense?"
        description={
          deleteTarget
            ? `Delete ${deleteTarget.title} (${deleteTarget.expenseCode})? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Expense"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          removeItem(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />

      <ConfirmModal
        open={Boolean(approveTarget)}
        title="Approve Expense?"
        description={
          approveTarget
            ? `Approve ${approveTarget.title} for ${formatCurrency(approveTarget.amount)}?`
            : ''
        }
        confirmLabel="Approve"
        tone="primary"
        onCancel={() => setApproveTarget(null)}
        onConfirm={() => {
          if (!approveTarget) return
          const next = applyExpenseDecision(approveTarget, {
            action: 'Approved',
            by: readAdminName(),
          })
          updateItem(approveTarget.id, next)
          showToast('Expense approved')
          setApproveTarget(null)
        }}
      />

      {rejectTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/45 px-[16px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setRejectTarget(null)}
        >
          <div
            className="w-full max-w-[460px] rounded-[28px] bg-white px-[28px] pt-[28px] pb-[24px] font-syne shadow-[0_24px_60px_rgba(16,24,40,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-center text-[22px] font-bold text-[#121212]">Reject Expense?</h2>
            <p className="mt-[10px] text-center text-[13px] text-[#667085]">
              Reject {rejectTarget.title} ({rejectTarget.expenseCode}). Optional reason below.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Rejection reason (optional)"
              className="mt-[16px] w-full resize-none rounded-[16px] border border-[#D0D5DD] px-[14px] py-[12px] text-[13px] outline-none focus:border-[#00265C]"
            />
            <div className="mt-[18px] grid grid-cols-2 gap-[12px]">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = applyExpenseDecision(rejectTarget, {
                    action: 'Rejected',
                    by: readAdminName(),
                    reason: rejectReason.trim(),
                  })
                  updateItem(rejectTarget.id, next)
                  showToast('Expense rejected')
                  setRejectTarget(null)
                  setRejectReason('')
                }}
                className="rounded-full bg-[#F04438] px-[16px] py-[12px] text-[13px] font-semibold text-white hover:bg-[#D92D20]"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
