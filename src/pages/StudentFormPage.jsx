import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import StudentForm from '../components/students/StudentForm'
import { APP_ROUTES } from '../constants/navigation'
import { useStudents } from '../hooks/useStudents'
import { getAdminHostelStudents } from '../services/studentService'

export default function StudentFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { students, toast, submitting, clearToast, addStudent, updateStudent } = useStudents()
  const mode = id ? 'edit' : 'add'

  const hostelStudents = useMemo(() => getAdminHostelStudents(students), [students])
  const student = useMemo(
    () => (id ? hostelStudents.find((item) => item.id === id) : null),
    [hostelStudents, id],
  )

  if (mode === 'edit' && !student) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Student not found</h1>
        <p className="mt-[8px] text-[13px] text-[#667085]">
          This student record is unavailable for your assigned hostel.
        </p>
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
    <>
      <StudentForm
        asPage
        open
        mode={mode}
        initialStudent={student}
        students={students}
        submitting={submitting}
        backTo={APP_ROUTES.students}
        onCancel={() => navigate(APP_ROUTES.students)}
        onSubmit={(form) => {
          if (mode === 'edit') {
            const result = updateStudent(student.id, form)
            if (result.ok) {
              navigate(APP_ROUTES.students, {
                state: { toast: { message: 'Student updated successfully', type: 'success' } },
              })
            }
            return result
          }
          const result = addStudent(form)
          if (result.ok) {
            navigate(APP_ROUTES.students, {
              state: { toast: { message: 'Student added successfully', type: 'success' } },
            })
          }
          return result
        }}
      />
      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
