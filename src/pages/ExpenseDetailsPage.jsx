import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ExpenseDetails from '../components/expenses/ExpenseDetails'
import { APP_ROUTES } from '../constants/navigation'
import { EXPENSES_STORAGE_KEY, SEED_EXPENSES } from '../data/expenses'
import { useLocalCollection } from '../hooks/useLocalCollection'

export default function ExpenseDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items: expenses } = useLocalCollection(EXPENSES_STORAGE_KEY, SEED_EXPENSES)
  const expense = useMemo(() => expenses.find((item) => item.id === id) || null, [expenses, id])

  if (!expense) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Expense not found</h1>
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.expenses)}
          className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold"
        >
          Back to Expenses
        </button>
      </div>
    )
  }

  return (
    <ExpenseDetails
      expense={expense}
      backTo={APP_ROUTES.expenses}
      editTo={APP_ROUTES.expenseEdit(expense.id)}
      onClose={() => navigate(APP_ROUTES.expenses)}
    />
  )
}
