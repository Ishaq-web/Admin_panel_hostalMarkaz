import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AnnouncementDetails from '../components/announcements/AnnouncementDetails'
import { APP_ROUTES } from '../constants/navigation'
import { ANNOUNCEMENTS_STORAGE_KEY, SEED_ANNOUNCEMENTS } from '../data/announcements'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { useStudents } from '../hooks/useStudents'

export default function AnnouncementDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { students } = useStudents()
  const { items: announcements } = useLocalCollection(
    ANNOUNCEMENTS_STORAGE_KEY,
    SEED_ANNOUNCEMENTS,
  )
  const announcement = useMemo(
    () => announcements.find((item) => item.id === id) || null,
    [announcements, id],
  )

  if (!announcement) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Announcement not found</h1>
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.announcements)}
          className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold"
        >
          Back to Announcements
        </button>
      </div>
    )
  }

  return (
    <AnnouncementDetails
      announcement={announcement}
      students={students}
      backTo={APP_ROUTES.announcements}
      editTo={APP_ROUTES.announcementEdit(announcement.id)}
      onClose={() => navigate(APP_ROUTES.announcements)}
    />
  )
}
