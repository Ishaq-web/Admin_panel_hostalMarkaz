import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import PaymentForm from '../components/payments/PaymentForm'
import { APP_ROUTES } from '../constants/navigation'
import { PAYMENTS_STORAGE_KEY, SEED_PAYMENTS } from '../data/payments'
import { useLocalCollection } from '../hooks/useLocalCollection'
import {
  applyPaymentToStudent,
  loadStudentsForAdmin,
  normalizePaymentPayload,
  reconcilePaymentChange,
  validatePaymentForm,
} from '../services/paymentService'

export default function PaymentFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    items: payments,
    toast,
    submitting,
    setSubmitting,
    clearToast,
    addItem,
    updateItem,
  } = useLocalCollection(PAYMENTS_STORAGE_KEY, SEED_PAYMENTS)

  const mode = id ? 'edit' : 'add'
  const [students, setStudents] = useState(() => loadStudentsForAdmin())

  useEffect(() => {
    const sync = () => setStudents(loadStudentsForAdmin())
    window.addEventListener('hostel-markaz-students-updated', sync)
    return () => window.removeEventListener('hostel-markaz-students-updated', sync)
  }, [])

  const payment = useMemo(() => (id ? payments.find((item) => item.id === id) : null), [payments, id])

  if (mode === 'edit' && !payment) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Payment not found</h1>
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.payments)}
          className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold"
        >
          Back to Payments
        </button>
      </div>
    )
  }

  const studentOptions = students.filter(
    (s) => s.status !== 'Checked Out' || mode === 'edit',
  )

  return (
    <>
      <PaymentForm
        asPage
        open
        mode={mode}
        initial={payment}
        students={studentOptions}
        submitting={submitting}
        backTo={APP_ROUTES.payments}
        onCancel={() => navigate(APP_ROUTES.payments)}
        onSubmit={(form) => {
          const errors = validatePaymentForm(form)
          if (Object.keys(errors).length) return { ok: false, errors }
          const student = students.find((s) => s.id === form.studentId)
          if (!student) return { ok: false, errors: { studentId: 'Student not found' } }

          setSubmitting(true)
          try {
            const payload = normalizePaymentPayload(form, {
              existing: mode === 'edit' ? payment : null,
              payments,
              student,
            })
            if (mode === 'edit' && payment) {
              updateItem(payment.id, payload)
              reconcilePaymentChange(payment, payload)
              setStudents(loadStudentsForAdmin())
              navigate(APP_ROUTES.paymentDetails(payment.id))
              return { ok: true }
            }
            const created = addItem(payload)
            applyPaymentToStudent(payload.studentId, payload.amount, payload.status)
            setStudents(loadStudentsForAdmin())
            navigate(created?.id ? APP_ROUTES.paymentDetails(created.id) : APP_ROUTES.payments)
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