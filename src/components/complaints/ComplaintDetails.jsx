import { Link } from 'react-router-dom'
import PageBackHeader from '../common/PageBackHeader'
import StatusBadge from '../common/StatusBadge'
import { formatDate } from '../../services/complaintService'

function InfoField({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] text-[#98A2B3]">{label}</p>
      <p className="mt-[8px] text-[14px] font-semibold text-[#121212]">{value ?? '—'}</p>
    </div>
  )
}

export default function ComplaintDetails({
  open = true,
  asPage = false,
  complaint,
  backTo,
  editTo,
  onClose,
}) {
  if ((!asPage && !open) || !complaint) return null

  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      <PageBackHeader title="Complaint Details" backTo={backTo} onBack={onClose} />
      <p className="-mt-[8px] mb-[8px] text-[13px] text-[#667085]">
        ID: <span className="font-semibold text-[#121212]">{complaint.complaintCode}</span>
      </p>

      <div className="grid grid-cols-1 gap-[18px] rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px] sm:grid-cols-2">
        <div className="sm:col-span-2 flex justify-end">
          <StatusBadge status={complaint.status} />
        </div>
        <InfoField label="Student" value={complaint.studentName} />
        <InfoField label="Room" value={complaint.roomNumber || '—'} />
        <InfoField label="Category" value={complaint.category} />
        <InfoField label="Priority" value={complaint.priority} />
        <InfoField label="Submitted" value={formatDate(complaint.submittedAt)} />
        <InfoField label="Updated" value={formatDate(complaint.updatedAt)} />
        <div className="sm:col-span-2">
          <p className="text-[12px] text-[#98A2B3]">Description</p>
          <p className="mt-[8px] text-[14px] font-semibold text-[#121212]">{complaint.description}</p>
        </div>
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
        {editTo ? (
          <Link
            to={editTo}
            className="inline-flex items-center justify-center rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white"
          >
            Edit Complaint
          </Link>
        ) : null}
      </div>
    </div>
  )
}
