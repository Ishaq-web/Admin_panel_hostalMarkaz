import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import RoomForm from '../components/rooms/RoomForm'
import { APP_ROUTES } from '../constants/navigation'
import { SEED_ROOMS, ROOMS_STORAGE_KEY } from '../data/rooms'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { normalizeRoomPayload, validateRoomForm } from '../services/roomService'

export default function RoomFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    items: rooms,
    toast,
    submitting,
    setSubmitting,
    clearToast,
    addItem,
    updateItem,
  } = useLocalCollection(ROOMS_STORAGE_KEY, SEED_ROOMS)

  const mode = id ? 'edit' : 'add'

  const room = useMemo(() => (id ? rooms.find((item) => item.id === id) : null), [rooms, id])

  if (mode === 'edit' && !room) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Room not found</h1>
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.rooms)}
          className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold"
        >
          Back to Rooms
        </button>
      </div>
    )
  }

  return (
    <>
      <RoomForm
        asPage
        open
        mode={mode}
        initialRoom={room}
        submitting={submitting}
        backTo={APP_ROUTES.rooms}
        onCancel={() => navigate(APP_ROUTES.rooms)}
        onSubmit={(form) => {
          const errors = validateRoomForm(form, {
            rooms,
            excludeId: mode === 'edit' ? room?.id : null,
          })
          if (Object.keys(errors).length) return { ok: false, errors }

          setSubmitting(true)
          try {
            if (mode === 'edit' && room) {
              updateItem(room.id, normalizeRoomPayload(form, { existing: room }))
              navigate(APP_ROUTES.roomDetails(room.id))
              return { ok: true }
            }
            const created = addItem(normalizeRoomPayload(form))
            navigate(created?.id ? APP_ROUTES.roomDetails(created.id) : APP_ROUTES.rooms)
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