export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  submitting = false,
  onCancel,
  onConfirm,
}) {
  if (!open) return null

  const confirmClass =
    tone === 'primary'
      ? 'bg-[#00265C] hover:bg-[#001F4D] shadow-[0_8px_18px_rgba(0,38,92,0.22)]'
      : 'bg-[#F04438] hover:bg-[#D92D20] shadow-[0_8px_18px_rgba(240,68,56,0.22)]'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/45 px-[16px]"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-[460px] rounded-[28px] bg-white px-[28px] pt-[28px] pb-[24px] font-syne shadow-[0_24px_60px_rgba(16,24,40,0.2)]"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="text-center text-[22px] leading-tight font-bold tracking-[-0.02em] text-[#121212]">
          {title}
        </h2>
        <p className="mt-[10px] text-center text-[13px] leading-[1.5] text-[#667085]">
          {description}
        </p>
        <div className="mt-[22px] grid grid-cols-2 gap-[12px]">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-full border border-[#121212] bg-white px-[16px] py-[12px] text-[13px] font-semibold text-[#121212] transition-colors hover:bg-[#F5F6F8] disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className={`rounded-full px-[16px] py-[12px] text-[13px] font-semibold text-white transition-colors disabled:opacity-60 ${confirmClass}`}
          >
            {submitting ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
