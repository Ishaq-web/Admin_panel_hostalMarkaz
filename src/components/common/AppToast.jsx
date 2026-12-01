export default function AppToast({ toast, onClose, className = '' }) {
  if (!toast) return null

  const styles =
    toast.type === 'error'
      ? 'border-[#F04438] bg-[#FDECEC] text-[#B42318]'
      : 'border-[#12B76A] bg-[#EAF8F0] text-[#027A48]'

  return (
    <div
      className={`pointer-events-none fixed z-[60] max-w-[360px] ${
        className || 'top-[88px] right-[16px] md:right-[24px]'
      }`}
    >
      <div
        className={`pointer-events-auto flex items-start gap-3 rounded-[14px] border px-[16px] py-[12px] font-syne shadow-[0_12px_30px_rgba(16,24,40,0.12)] ${styles}`}
        role="status"
      >
        <p className="flex-1 text-[13px] leading-[1.4] font-medium">{toast.message}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-[12px] font-semibold opacity-70 transition-opacity hover:opacity-100"
        >
          Close
        </button>
      </div>
    </div>
  )
}
