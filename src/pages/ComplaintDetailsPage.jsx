import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ComplaintDetails from '../components/complaints/ComplaintDetails'
import { APP_ROUTES } from '../constants/navigation'
import { COMPLAINTS_STORAGE_KEY, SEED_COMPLAINTS } from '../data/complaints'
import { useLocalCollection } from '../hooks/useLocalCollection'

export default function ComplaintDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items: complaints } = useLocalCollection(COMPLAINTS_STORAGE_KEY, SEED_COMPLAINTS)

  const complaint = useMemo(() => complaints.find((item) => item.id === id), [complaints, id])

  if (!complaint) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Complaint not found</h1>
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.complaints)}
          className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold"
        >
          Back to Complaints
        </button>
      </div>
    )
  }

  return (
    <ComplaintDetails
      asPage
      open
      complaint={complaint}
      backTo={APP_ROUTES.complaints}
      editTo={APP_ROUTES.complaintEdit(complaint.id)}
      onClose={() => navigate(APP_ROUTES.complaints)}
    />
  )
}