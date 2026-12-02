import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PaymentDetails from '../components/payments/PaymentDetails'
import { APP_ROUTES } from '../constants/navigation'
import { PAYMENTS_STORAGE_KEY, SEED_PAYMENTS } from '../data/payments'
import { useLocalCollection } from '../hooks/useLocalCollection'

export default function PaymentDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items: payments } = useLocalCollection(PAYMENTS_STORAGE_KEY, SEED_PAYMENTS)

  const payment = useMemo(() => payments.find((item) => item.id === id), [payments, id])

  if (!payment) {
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

  return (
    <PaymentDetails
      asPage
      open
      payment={payment}
      backTo={APP_ROUTES.payments}
      editTo={APP_ROUTES.paymentEdit(payment.id)}
      onClose={() => navigate(APP_ROUTES.payments)}
    />
  )
}