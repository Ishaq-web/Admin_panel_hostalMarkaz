import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import RoomDetails from '../components/rooms/RoomDetails'
import { APP_ROUTES } from '../constants/navigation'
import { SEED_ROOMS, ROOMS_STORAGE_KEY } from '../data/rooms'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { enrichRoom } from '../services/roomService'
import { loadStudentsFromStorage } from '../services/studentService'

export default function RoomDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items: rooms } = useLocalCollection(ROOMS_STORAGE_KEY, SEED_ROOMS)
  const [students, setStudents] = useState(() => loadStudentsFromStorage())

  useEffect(() => {
    const sync = () => setStudents(loadStudentsFromStorage())
    window.addEventListener('hostel-markaz-students-updated', sync)
    return () => window.removeEventListener('hostel-markaz-students-updated', sync)
  }, [])

  const room = useMemo(() => {
    const raw = rooms.find((item) => item.id === id)
    return raw ? enrichRoom(raw, students) : null
  }, [rooms, students, id])

  if (!room) {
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
    <RoomDetails
      asPage
      open
      room={room}
      backTo={APP_ROUTES.rooms}
      editTo={APP_ROUTES.roomEdit(room.id)}
      onClose={() => navigate(APP_ROUTES.rooms)}
    />
  )
}