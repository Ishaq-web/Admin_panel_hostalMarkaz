import { Link } from 'react-router-dom'
import PageBackHeader from '../common/PageBackHeader'
import StatusBadge from '../common/StatusBadge'
import { formatCurrency } from '../../services/roomService'

function InfoField({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] font-medium text-[#98A2B3]">{label}</p>
      <p className="mt-[8px] break-words text-[14px] font-semibold text-[#121212]">{value ?? '—'}</p>
    </div>
  )
}

export default function RoomDetails({
  open = true,
  asPage = false,
  room,
  backTo,
  editTo,
  onClose,
}) {
  if ((!asPage && !open) || !room) return null

  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      <PageBackHeader title="Room Details" backTo={backTo} onBack={onClose} />
      <p className="-mt-[8px] mb-[8px] text-[13px] text-[#667085]">
        Room: <span className="font-semibold text-[#121212]">{room.number}</span>
      </p>

      <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
        <div className="mb-[14px] flex justify-end">
          <StatusBadge status={room.computedStatus || room.status} />
        </div>
        <div className="grid grid-cols-1 gap-y-[18px] gap-x-[16px] sm:grid-cols-2">
          <InfoField label="Floor" value={room.floor} />
          <InfoField label="Type" value={room.type} />
          <InfoField label="Capacity" value={room.capacity} />
          <InfoField label="Occupied Beds" value={room.occupiedBeds} />
          <InfoField label="Available Beds" value={room.availableBeds} />
          <InfoField label="Monthly Price" value={formatCurrency(room.monthlyPrice)} />
          <InfoField label="Notes" value={room.notes || '—'} />
        </div>
        <div className="mt-[18px]">
          <p className="text-[12px] font-medium text-[#98A2B3]">Assigned Students</p>
          <div className="mt-[8px] space-y-[8px]">
            {(room.assignedStudents || []).length ? (
              room.assignedStudents.map((s) => (
                <div
                  key={s.studentId}
                  className="rounded-[12px] border border-[#E8EAF0] px-[12px] py-[10px] text-[13px] text-[#344054]"
                >
                  {s.studentName} · {s.studentCode} · Bed {s.bed}
                </div>
              ))
            ) : (
              <p className="text-[13px] text-[#98A2B3]">No students assigned</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-[22px] grid grid-cols-2 gap-[12px]">
        {backTo ? (
          <Link
            to={backTo}
            className="inline-flex items-center justify-center rounded-full border border-[#121212] bg-white px-[16px] py-[12px] text-[13px] font-semibold text-[#121212] transition-colors hover:bg-[#F5F6F8]"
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
            className="inline-flex items-center justify-center rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D]"
          >
            Edit Room
          </Link>
        ) : null}
      </div>
    </div>
  )
}
