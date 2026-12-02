import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import ExpenseForm from '../components/expenses/ExpenseForm'
import { APP_ROUTES } from '../constants/navigation'
import { EXPENSES_STORAGE_KEY, SEED_EXPENSES } from '../data/expenses'
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from '../data/settings'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { normalizeExpensePayload, validateExpenseForm } from '../services/expenseService'

function readAdminName() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS.fullName
    const parsed = JSON.parse(raw)
    return parsed.fullName || DEFAULT_SETTINGS.fullName
  } catch {
    return DEFAULT_SETTINGS.fullName
  }
}

export default function ExpenseFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    items: expenses,
    toast,
    submitting,
    setSubmitting,
    clearToast,
    addItem,
    updateItem,
  } = useLocalCollection(EXPENSES_STORAGE_KEY, SEED_EXPENSES)

  const mode = id ? 'edit' : 'add'
  const expense = useMemo(
    () => (id ? expenses.find((item) => item.id === id) : null),
    [expenses, id],
  )
  const addedBy = readAdminName()

  if (mode === 'edit' && !expense) {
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
    <>
      <ExpenseForm
        asPage
        open
        mode={mode}
        initial={expense}
        submitting={submitting}
        addedBy={addedBy}
        backTo={APP_ROUTES.expenses}
        onCancel={() => navigate(APP_ROUTES.expenses)}
        onSubmit={(form) => {
          const errors = validateExpenseForm(form)
          if (Object.keys(errors).length) return { ok: false, errors }
          setSubmitting(true)
          try {
            const payload = normalizeExpensePayload(form, {
              existing: mode === 'edit' ? expense : null,
              expenses,
              addedBy,
            })
            if (mode === 'edit') {
              updateItem(expense.id, payload)
              navigate(APP_ROUTES.expenseDetails(expense.id))
              return { ok: true }
            }
            const created = addItem(payload)
            navigate(created?.id ? APP_ROUTES.expenseDetails(created.id) : APP_ROUTES.expenses)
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
