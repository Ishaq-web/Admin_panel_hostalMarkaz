import { Link } from 'react-router-dom'
import PageBackHeader from '../common/PageBackHeader'
import StatusBadge from '../common/StatusBadge'
import {
  formatCurrency,
  formatDate,
  resolveCategory,
} from '../../services/expenseService'

function InfoField({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] text-[#98A2B3]">{label}</p>
      <p className="mt-[8px] break-words text-[14px] font-semibold text-[#121212]">{value || '—'}</p>
    </div>
  )
}

export default function ExpenseDetails({ expense, backTo, editTo, onClose }) {
  if (!expense) return null

  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      <PageBackHeader title="Expense Details" backTo={backTo} onBack={onClose} />
      <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px] text-[#667085]">
          ID: <span className="font-semibold text-[#121212]">{expense.expenseCode}</span>
          {' · '}
          {expense.title}
        </p>
        <div className="flex flex-wrap gap-[8px]">
          <StatusBadge status={expense.paymentStatus} />
          <StatusBadge status={expense.approvalStatus} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-[18px] rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px] sm:grid-cols-2">
        <InfoField label="Amount" value={formatCurrency(expense.amount)} />
        <InfoField label="Category" value={resolveCategory(expense)} />
        <InfoField label="Expense Date" value={formatDate(expense.expenseDate)} />
        <InfoField label="Payment Method" value={expense.paymentMethod} />
        <InfoField label="Payment Status" value={expense.paymentStatus} />
        <InfoField label="Approval Status" value={expense.approvalStatus} />
        <InfoField label="Vendor" value={expense.vendorName} />
        <InfoField label="Reference" value={expense.referenceNumber} />
        <InfoField label="Added By" value={expense.addedBy} />
        <InfoField label="Created" value={formatDate(expense.createdAt)} />
        <div className="sm:col-span-2">
          <InfoField label="Description" value={expense.description} />
        </div>
        <div className="sm:col-span-2">
          <InfoField label="Notes" value={expense.notes} />
        </div>
        {expense.receiptDataUrl ? (
          <div className="sm:col-span-2">
            <p className="text-[12px] text-[#98A2B3]">Receipt / Invoice</p>
            {String(expense.receiptDataUrl).startsWith('data:image') ? (
              <img
                src={expense.receiptDataUrl}
                alt="Receipt"
                className="mt-[10px] max-h-[220px] rounded-[16px] border border-[#EEF0F4] object-contain"
              />
            ) : (
              <a
                href={expense.receiptDataUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-[8px] inline-flex text-[13px] font-semibold text-[#00265C]"
              >
                Open attachment
              </a>
            )}
          </div>
        ) : null}
      </div>

      <div className="mt-[16px] rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
        <h3 className="mb-[12px] text-[13px] font-semibold text-[#00265C]">Approval History</h3>
        {(expense.approvalHistory || []).length ? (
          <div className="space-y-[10px]">
            {expense.approvalHistory.map((entry, index) => (
              <div
                key={`${entry.at}-${index}`}
                className="rounded-[12px] border border-[#E8EAF0] px-[12px] py-[10px] text-[13px] text-[#344054]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#121212]">{entry.action}</span>
                  <span className="text-[12px] text-[#98A2B3]">{formatDate(entry.at)}</span>
                </div>
                <p className="mt-[4px] text-[12px] text-[#667085]">By {entry.by || '—'}</p>
                {entry.reason ? (
                  <p className="mt-[4px] text-[12px] text-[#667085]">Reason: {entry.reason}</p>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[13px] text-[#98A2B3]">No approval decisions yet.</p>
        )}
        {expense.rejectionReason ? (
          <p className="mt-[12px] text-[13px] text-[#F04438]">
            Rejection reason: {expense.rejectionReason}
          </p>
        ) : null}
      </div>

      <div className="mt-[22px] grid grid-cols-2 gap-[12px]">
        {backTo ? (
          <Link
            to={backTo}
            className="inline-flex items-center justify-center rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold"
          >
            Back
          </Link>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold"
          >
            Back
          </button>
        )}
        {editTo ? (
          <Link
            to={editTo}
            className="inline-flex items-center justify-center rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white"
          >
            Edit Expense
          </Link>
        ) : null}
      </div>
    </div>
  )
}
