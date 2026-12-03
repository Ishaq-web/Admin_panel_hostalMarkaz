import { Link } from 'react-router-dom'
import PageBackHeader from '../common/PageBackHeader'
import StatusBadge from '../common/StatusBadge'
import {
  formatDate,
  isAnnouncementExpired,
  resolveAudienceLabel,
} from '../../services/announcementService'

function InfoField({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] text-[#98A2B3]">{label}</p>
      <p className="mt-[8px] break-words text-[14px] font-semibold text-[#121212]">{value || '—'}</p>
    </div>
  )
}

export default function AnnouncementDetails({
  announcement,
  students = [],
  backTo,
  editTo,
  onClose,
}) {
  if (!announcement) return null
  const expired = isAnnouncementExpired(announcement)

  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      <PageBackHeader title="Announcement Details" backTo={backTo} onBack={onClose} />
      <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px] text-[#667085]">
          ID:{' '}
          <span className="font-semibold text-[#121212]">{announcement.announcementCode}</span>
          {' · '}
          {announcement.title}
        </p>
        <div className="flex flex-wrap gap-[8px]">
          <StatusBadge status={announcement.priority} />
          <StatusBadge status={announcement.status} />
          {expired ? <StatusBadge status="Expired" /> : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-[18px] rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px] sm:grid-cols-2">
        <InfoField label="Category" value={announcement.category} />
        <InfoField label="Target Audience" value={resolveAudienceLabel(announcement, students)} />
        <InfoField label="Priority" value={announcement.priority} />
        <InfoField label="Status" value={announcement.status} />
        <InfoField label="Publish Date" value={formatDate(announcement.publishDate)} />
        <InfoField label="Expiry Date" value={formatDate(announcement.expiryDate)} />
        <div className="sm:col-span-2">
          <InfoField label="Message" value={announcement.message} />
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
            Back
          </button>
        )}
        {editTo ? (
          <Link
            to={editTo}
            className="inline-flex items-center justify-center rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white"
          >
            Edit Announcement
          </Link>
        ) : null}
      </div>
    </div>
  )
}
