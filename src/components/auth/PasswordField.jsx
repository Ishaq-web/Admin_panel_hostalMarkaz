import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

const inputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white py-[12px] pr-[48px] pl-[18px] text-[13px] font-medium text-[#121212] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#00265C]'

export default function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder = 'Enter password',
  error,
  autoComplete = 'current-password',
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-[8px] block text-[13px] font-semibold text-[#121212]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`${inputClass} ${error ? 'border-[#F04438]' : ''}`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute top-1/2 right-[14px] -translate-y-1/2 text-[#98A2B3] transition-colors hover:text-[#00265C]"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
    </div>
  )
}

export const authInputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#00265C]'
