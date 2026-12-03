import { useEffect, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import StatusBadge from '../components/common/StatusBadge'
import { ADMIN_HOSTEL } from '../constants/adminConfig'
import {
  SUPER_ADMIN_ALERTS_EVENT,
  formatAlertDate,
  getAlertsForAdmin,
} from '../services/superAdminAlertService'

export default function SuperAdminAlerts() {
  const { search: headerSearch = '' } = useOutletContext() || {}
  const [tick, setTick] = useState(0)
  const [selected, setSelected] = useState(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1)
    window.addEventListener(SUPER_ADMIN_ALERTS_EVENT, refresh)
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener(SUPER_ADMIN_ALERTS_EVENT, refresh)
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  useEffect(() => {
    setSearch(headerSearch)
  }, [headerSearch])

  const alerts = useMemo(() => getAlertsForAdmin(), [tick])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return alerts
    return alerts.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.alertCode?.toLowerCase().includes(q),
    )
  }, [alerts, search])

  return (
    <>
      <div className="mb-[20px]">
        <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
          Super Admin Alerts
        </h1>
        <p className="mt-[10px] text-[13px] text-[#667085]">
          Alerts sent by Super Admin for {ADMIN_HOSTEL.name}.
        </p>
      </div>

      <div className="mb-[14px] flex flex-wrap gap-[10px]">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search alerts"
          className="h-[38px] rounded-full border border-[#E6EAF0] bg-[#FCFCFC] px-[16px] text-[13px] outline-none focus:border-[#00265C] sm:w-[220px]"
        />
      </div>

      <div className="rounded-[24px] bg-white px-[20px] py-[18px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h2 className="text-[15px] font-semibold text-[#121212]">Alerts Inbox</h2>
        <div className="mt-[14px] space-y-[10px]">
          {filtered.length ? (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="flex w-full flex-col gap-2 rounded-[14px] border border-[#E8EAF0] px-[14px] py-[12px] text-left transition-colors hover:border-[#00265C]/35 hover:bg-[#F8FAFC] sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#121212]">{item.title}</p>
                  <p className="mt-[4px] line-clamp-2 text-[12px] text-[#667085]">{item.message}</p>
                  <p className="mt-[6px] text-[11px] text-[#98A2B3]">
                    {item.alertCode || item.id} · {item.category}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-[8px]">
                  <StatusBadge status={item.priority} />
                  <span className="text-[11px] text-[#98A2B3]">
                    {formatAlertDate(item.publishDate)}
                  </span>
                </div>
              </button>
            ))
          ) : (
            <p className="rounded-[14px] border border-dashed border-[#E8EAF0] px-[14px] py-[28px] text-center text-[13px] text-[#98A2B3]">
              No alerts from Super Admin yet
            </p>
          )}
        </div>
      </div>

      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/45 px-[16px] py-[24px]"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-[520px] rounded-[28px] bg-white px-[28px] pt-[26px] pb-[24px] font-syne shadow-[0_24px_60px_rgba(16,24,40,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[22px] font-bold text-[#121212]">Alert Details</h2>
                <p className="mt-[8px] text-[13px] text-[#667085]">
                  {selected.alertCode || selected.id}
                </p>
              </div>
              <StatusBadge status={selected.priority} />
            </div>
            <div className="mt-[20px] space-y-[14px] rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
              <div>
                <p className="text-[12px] text-[#98A2B3]">Title</p>
                <p className="mt-[8px] text-[14px] font-semibold text-[#121212]">{selected.title}</p>
              </div>
              <div>
                <p className="text-[12px] text-[#98A2B3]">Message</p>
                <p className="mt-[8px] text-[14px] font-semibold text-[#121212]">{selected.message}</p>
              </div>
              <div>
                <p className="text-[12px] text-[#98A2B3]">Category</p>
                <p className="mt-[8px] text-[14px] font-semibold text-[#121212]">
                  {selected.category}
                </p>
              </div>
              <div>
                <p className="text-[12px] text-[#98A2B3]">Date</p>
                <p className="mt-[8px] text-[14px] font-semibold text-[#121212]">
                  {formatAlertDate(selected.publishDate)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mt-[22px] w-full rounded-full border border-[#121212] bg-white px-[16px] py-[12px] text-[13px] font-semibold text-[#121212] transition-colors hover:bg-[#F5F6F8]"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
