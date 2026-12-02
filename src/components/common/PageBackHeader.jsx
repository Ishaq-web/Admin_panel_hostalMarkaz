import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function PageBackHeader({
  title,
  onBack,
  backTo,
  ariaLabel = 'Go back',
}) {
  const backClassName =
    'flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border border-[#E6EAF0] text-[#667085] transition-colors hover:border-[#00265C] hover:text-[#00265C]'

  return (
    <div className="mb-[22px] flex items-center gap-[12px]">
      {backTo ? (
        <Link to={backTo} className={backClassName} aria-label={ariaLabel}>
          <ArrowLeft size={16} strokeWidth={2} />
        </Link>
      ) : (
        <button type="button" onClick={onBack} className={backClassName} aria-label={ariaLabel}>
          <ArrowLeft size={16} strokeWidth={2} />
        </button>
      )}
      <h1 className="text-[22px] leading-none font-bold tracking-[-0.02em] text-[#121212] sm:text-[24px]">
        {title}
      </h1>
    </div>
  )
}
