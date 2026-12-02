import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import StudentDetails from '../components/students/StudentDetails'
import { APP_ROUTES } from '../constants/navigation'
import { useStudents } from '../hooks/useStudents'
import { getAdminHostelStudents } from '../services/studentService'

export default function StudentDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { students } = useStudents()
  const student = useMemo(
    () => getAdminHostelStudents(students).find((item) => item.id === id),
    [students, id],
  )

  if (!student) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Student not found</h1>
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.students)}
          className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold"
        >
          Back to Students
        </button>
      </div>
    )
  }

  return (
    <StudentDetails
      asPage
      open
      student={student}
      backTo={APP_ROUTES.students}
      editTo={APP_ROUTES.studentEdit(student.id)}
      onClose={() => navigate(APP_ROUTES.students)}
    />
  )
}
