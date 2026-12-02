import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import StaffDetails from '../components/staff/StaffDetails'
import { APP_ROUTES } from '../constants/navigation'
import { SEED_STAFF, STAFF_STORAGE_KEY } from '../data/staff'
import { useLocalCollection } from '../hooks/useLocalCollection'

export default function StaffDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items: staffList } = useLocalCollection(STAFF_STORAGE_KEY, SEED_STAFF)
  const staff = useMemo(() => staffList.find((item) => item.id === id) || null, [staffList, id])

  if (!staff) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Staff not found</h1>
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.staff)}
          className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold"
        >
          Back to Staff
        </button>
      </div>
    )
  }

  return (
    <StaffDetails
      staff={staff}
      backTo={APP_ROUTES.staff}
      editTo={APP_ROUTES.staffEdit(staff.id)}
      permissionsTo={APP_ROUTES.staffPermissions(staff.id)}
      onClose={() => navigate(APP_ROUTES.staff)}
    />
  )
}
