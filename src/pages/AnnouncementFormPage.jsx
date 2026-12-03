import { useMemo, useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import AnnouncementForm from '../components/announcements/AnnouncementForm'
import { APP_ROUTES } from '../constants/navigation'
import { ANNOUNCEMENTS_STORAGE_KEY, SEED_ANNOUNCEMENTS } from '../data/announcements'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { loadStudentsForAdmin } from '../services/paymentService'
import { loadRoomsFromStorage } from '../services/roomService'
import {
  normalizeAnnouncementPayload,
  validateAnnouncementForm,
} from '../services/announcementService'

export default function AnnouncementFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    items: announcements,
    toast,
    submitting,
    setSubmitting,
    clearToast,
    addItem,
    updateItem,
  } = useLocalCollection(ANNOUNCEMENTS_STORAGE_KEY, SEED_ANNOUNCEMENTS)

  const mode = id ? 'edit' : 'add'
  const [students, setStudents] = useState(() => loadStudentsForAdmin())
  const rooms = useMemo(() => loadRoomsFromStorage(), [])

  useEffect(() => {
    const sync = () => setStudents(loadStudentsForAdmin())
    window.addEventListener('hostel-markaz-students-updated', sync)
    return () => window.removeEventListener('hostel-markaz-students-updated', sync)
  }, [])

  const announcement = useMemo(
    () => (id ? announcements.find((item) => item.id === id) : null),
    [announcements, id],
  )

  if (mode === 'edit' && !announcement) {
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
    <>
      <AnnouncementForm
        mode={mode}
        initial={announcement}
        students={students.filter((s) => s.status !== 'Checked Out')}
        rooms={rooms}
        submitting={submitting}
        backTo={APP_ROUTES.announcements}
        onCancel={() => navigate(APP_ROUTES.announcements)}
        onSubmit={(form) => {
          const errors = validateAnnouncementForm(form)
          if (Object.keys(errors).length) return { ok: false, errors }
          setSubmitting(true)
          try {
            const payload = normalizeAnnouncementPayload(form, {
              existing: mode === 'edit' ? announcement : null,
              list: announcements,
            })
            if (mode === 'edit') {
              updateItem(announcement.id, payload)
              navigate(APP_ROUTES.announcementDetails(announcement.id))
              return { ok: true }
            }
            const created = addItem(payload)
            navigate(
              created?.id
                ? APP_ROUTES.announcementDetails(created.id)
                : APP_ROUTES.announcements,
            )
            return { ok: true }
          } finally {
            setSubmitting(false)
          }
        }}
      />
      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
