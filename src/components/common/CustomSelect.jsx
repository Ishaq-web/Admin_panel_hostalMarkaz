import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Search } from 'lucide-react'

const SIZE_STYLES = {
  sm: {
    trigger: 'h-[30px] min-w-[96px] rounded-full px-[12px] pr-[28px] text-[12px]',
    iconRight: 'right-[8px]',
    iconSize: 14,
    option: 'px-[12px] py-[8px] text-[12px]',
    menuRadius: 'rounded-[14px]',
    search: 'h-[34px] px-[12px] text-[12px]',
  },
  md: {
    trigger: 'h-[38px] min-w-[110px] rounded-full px-[16px] pr-[34px] text-[13px]',
    iconRight: 'right-[12px]',
    iconSize: 15,
    option: 'px-[14px] py-[9px] text-[13px]',
    menuRadius: 'rounded-[16px]',
    search: 'h-[36px] px-[12px] text-[13px]',
  },
  lg: {
    trigger: 'h-[46px] w-full rounded-full px-[18px] pr-[42px] text-[13px]',
    iconRight: 'right-[16px]',
    iconSize: 16,
    option: 'px-[16px] py-[10px] text-[13px]',
    menuRadius: 'rounded-[18px]',
    search: 'h-[38px] px-[14px] text-[13px]',
  },
}

function normalizeOptions(options = []) {
  return options.map((option) => {
    if (typeof option === 'string' || typeof option === 'number') {
      return { value: String(option), label: String(option) }
    }
    return {
      value: String(option.value),
      label: String(option.label ?? option.value),
      disabled: Boolean(option.disabled),
    }
  })
}

function getMenuStyle(trigger, optionCount, searchable, size) {
  if (!trigger) return null
  const rect = trigger.getBoundingClientRect()
  const viewportHeight = window.innerHeight
  const estimatedHeight = Math.min(280, 16 + optionCount * 40 + (searchable ? 52 : 0))
  const spaceBelow = viewportHeight - rect.bottom
  const openUpward = spaceBelow < estimatedHeight && rect.top > spaceBelow

  return {
    position: 'fixed',
    left: rect.left,
    width: Math.max(rect.width, size === 'sm' ? 120 : 140),
    top: openUpward ? 'auto' : rect.bottom + 6,
    bottom: openUpward ? viewportHeight - rect.top + 6 : 'auto',
    zIndex: 80,
  }
}

function focusWithoutScroll(element) {
  if (!element) return
  element.focus({ preventScroll: true })
}

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select',
  disabled = false,
  searchable = false,
  searchPlaceholder = 'Search...',
  size = 'md',
  className = '',
  menuClassName = '',
  fullWidth = false,
  id,
  name,
  'aria-label': ariaLabel,
}) {
  const reactId = useId()
  const listboxId = id || `custom-select-${reactId}`
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const searchRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [menuStyle, setMenuStyle] = useState(null)

  const normalized = useMemo(() => normalizeOptions(options), [options])
  const sizeStyles = SIZE_STYLES[size] || SIZE_STYLES.md

  const selected = normalized.find((option) => option.value === String(value ?? ''))
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return normalized
    return normalized.filter((option) => option.label.toLowerCase().includes(q))
  }, [normalized, query])

  const updateMenuPosition = () => {
    const nextStyle = getMenuStyle(
      triggerRef.current,
      filtered.length || normalized.length,
      searchable,
      size,
    )
    if (nextStyle) setMenuStyle(nextStyle)
  }

  const openMenu = () => {
    if (disabled) return
    const nextStyle = getMenuStyle(
      triggerRef.current,
      filtered.length || normalized.length,
      searchable,
      size,
    )
    const selectedIndex = filtered.findIndex((option) => option.value === String(value ?? ''))
    setMenuStyle(nextStyle)
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0)
    setOpen(true)
  }

  const close = () => {
    setOpen(false)
    setQuery('')
    setActiveIndex(-1)
    setMenuStyle(null)
  }

  useLayoutEffect(() => {
    if (!open) return undefined
    updateMenuPosition()
    return undefined
  }, [open, filtered.length, searchable, size])

  useEffect(() => {
    if (!open || !menuStyle) return undefined

    const frame = requestAnimationFrame(() => {
      if (searchable) focusWithoutScroll(searchRef.current)
      else focusWithoutScroll(menuRef.current)
    })

    const onPointerDown = (event) => {
      const target = event.target
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return
      close()
    }

    const onReposition = () => updateMenuPosition()

    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('resize', onReposition)
    window.addEventListener('scroll', onReposition, true)

    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('resize', onReposition)
      window.removeEventListener('scroll', onReposition, true)
    }
  }, [open, menuStyle, searchable])

  const selectOption = (option) => {
    if (!option || option.disabled) return
    onChange?.(option.value)
    close()
    focusWithoutScroll(triggerRef.current)
  }

  const moveActive = (direction) => {
    if (!filtered.length) return
    setActiveIndex((prev) => {
      let next = prev
      for (let i = 0; i < filtered.length; i += 1) {
        next = (next + direction + filtered.length) % filtered.length
        if (!filtered[next]?.disabled) return next
      }
      return prev
    })
  }

  const onTriggerKeyDown = (event) => {
    if (disabled) return
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) openMenu()
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      close()
    }
  }

  const onMenuKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      focusWithoutScroll(triggerRef.current)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      moveActive(1)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      moveActive(-1)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (activeIndex >= 0) selectOption(filtered[activeIndex])
    }
  }

  const menu =
    open && menuStyle
      ? createPortal(
          <div
            ref={menuRef}
            id={`${listboxId}-listbox`}
            role="listbox"
            tabIndex={-1}
            aria-activedescendant={
              activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
            }
            style={menuStyle}
            onKeyDown={onMenuKeyDown}
            className={`overflow-hidden border border-[#E6EAF0] bg-white shadow-[0_16px_40px_rgba(16,24,40,0.14)] outline-none ${sizeStyles.menuRadius} ${menuClassName}`}
          >
            {searchable ? (
              <div className="border-b border-[#EEF0F4] p-[8px]">
                <div className="relative">
                  <Search
                    size={14}
                    className="pointer-events-none absolute top-1/2 left-[12px] -translate-y-1/2 text-[#98A2B3]"
                  />
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setActiveIndex(0)
                    }}
                    placeholder={searchPlaceholder}
                    className={`w-full rounded-full border border-[#E6EAF0] bg-[#F8FAFC] pl-[34px] font-syne text-[#121212] outline-none placeholder:text-[#98A2B3] focus:border-[#00265C] ${sizeStyles.search}`}
                  />
                </div>
              </div>
            ) : null}

            <div className="max-h-[240px] overflow-y-auto py-[6px]">
              {filtered.length === 0 ? (
                <p className="px-[14px] py-[12px] font-syne text-[12px] text-[#98A2B3]">
                  No options found
                </p>
              ) : (
                filtered.map((option, index) => {
                  const isSelected = option.value === String(value ?? '')
                  const isActive = index === activeIndex
                  return (
                    <button
                      key={option.value}
                      id={`${listboxId}-option-${index}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectOption(option)}
                      className={`flex w-full items-center justify-between gap-3 text-left font-syne transition-colors ${sizeStyles.option} ${
                        option.disabled
                          ? 'cursor-not-allowed text-[#D0D5DD]'
                          : isSelected
                            ? 'bg-[#EEF4FF] font-semibold text-[#00265C]'
                            : isActive
                              ? 'bg-[#F5F7FB] text-[#121212]'
                              : 'text-[#667085] hover:bg-[#F5F7FB] hover:text-[#121212]'
                      }`}
                    >
                      <span className="truncate">{option.label}</span>
                      {isSelected ? (
                        <Check size={14} strokeWidth={2.4} className="shrink-0" />
                      ) : null}
                    </button>
                  )
                })
              )}
            </div>
          </div>,
          document.body,
        )
      : null

  return (
    <div
      ref={rootRef}
      className={`relative inline-block ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {name ? <input type="hidden" name={name} value={value ?? ''} /> : null}
      <button
        ref={triggerRef}
        id={listboxId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${listboxId}-listbox`}
        aria-label={ariaLabel || placeholder}
        onClick={() => {
          if (disabled) return
          if (open) close()
          else openMenu()
        }}
        onKeyDown={onTriggerKeyDown}
        className={`relative flex items-center border bg-white font-syne font-medium outline-none transition-all ${
          fullWidth ? 'w-full' : ''
        } ${sizeStyles.trigger} ${
          disabled
            ? 'cursor-not-allowed border-[#E6EAF0] text-[#D0D5DD]'
            : open
              ? 'border-[#00265C] text-[#121212] shadow-[0_0_0_3px_rgba(0,38,92,0.08)]'
              : 'border-[#E6EAF0] text-[#667085] hover:border-[#C8D0E0]'
        }`}
      >
        <span className={`truncate ${selected ? 'text-[#121212]' : 'text-[#98A2B3]'}`}>
          {selected?.label || placeholder}
        </span>
        <ChevronDown
          size={sizeStyles.iconSize}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#98A2B3] transition-transform duration-200 ${sizeStyles.iconRight} ${
            open ? 'rotate-180 text-[#00265C]' : ''
          }`}
        />
      </button>
      {menu}
    </div>
  )
}
