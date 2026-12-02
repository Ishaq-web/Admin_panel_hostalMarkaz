import { Link } from 'react-router-dom'
import PageBackHeader from '../common/PageBackHeader'
import StatusBadge from '../common/StatusBadge'
import { ADMIN_HOSTEL } from '../../constants/adminConfig'
import { formatCurrency, formatDate } from '../../services/paymentService'

function InfoField({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] text-[#98A2B3]">{label}</p>
      <p className="mt-[8px] text-[14px] font-semibold text-[#121212]">{value ?? '—'}</p>
    </div>
  )
}

export function printPaymentReceipt(payment) {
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

export default function PaymentDetails({
  open = true,
  asPage = false,
  payment,
  backTo,
  editTo,
  onClose,
}) {
  if ((!asPage && !open) || !payment) return null

  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      <PageBackHeader title="Payment Details" backTo={backTo} onBack={onClose} />
      <p className="-mt-[8px] mb-[8px] text-[13px] text-[#667085]">
        ID: <span className="font-semibold text-[#121212]">{payment.paymentCode}</span>
      </p>

      <div className="grid grid-cols-1 gap-[18px] rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px] sm:grid-cols-2">
        <div className="sm:col-span-2 flex justify-end">
          <StatusBadge status={payment.status} />
        </div>
        <InfoField label="Student" value={`${payment.studentName} (${payment.studentCode})`} />
        <InfoField label="Room" value={payment.roomNumber || '—'} />
        <InfoField label="Amount" value={formatCurrency(payment.amount)} />
        <InfoField label="Date" value={formatDate(payment.paymentDate)} />
        <InfoField label="Method" value={payment.method} />
        <InfoField label="Reference" value={payment.referenceId || '—'} />
        <InfoField label="Notes" value={payment.notes || '—'} />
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
            Close
          </button>
        )}
        <button
          type="button"
          onClick={() => printPaymentReceipt(payment)}
          className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white"
        >
          Print Receipt
        </button>
      </div>

      {editTo ? (
        <div className="mt-[12px]">
          <Link
            to={editTo}
            className="inline-flex w-full items-center justify-center rounded-full border border-[#E6EAF0] px-[16px] py-[12px] text-[13px] font-semibold text-[#344054] hover:border-[#00265C] hover:text-[#00265C]"
          >
            Edit Payment
          </Link>
        </div>
      ) : null}
    </div>
  )
}
