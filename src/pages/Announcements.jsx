import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import PaginationFooter from '../components/common/PaginationFooter'
import StatusBadge from '../components/common/StatusBadge'
import { ADMIN_HOSTEL, PAGE_SIZE } from '../constants/adminConfig'
import {
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_STATUS_OPTIONS,
} from '../constants/announcementConfig'
import { APP_ROUTES } from '../constants/navigation'
import { ANNOUNCEMENTS_STORAGE_KEY, SEED_ANNOUNCEMENTS } from '../data/announcements'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { useStudents } from '../hooks/useStudents'
import {
  formatDate,
  getAnnouncementStats,
  isAnnouncementExpired,
  resolveAudienceLabel,
} from '../services/announcementService'
import { monthOverMonthChange } from '../utils/stats'

export default function Announcements() {
  const navigate = useNavigate()
  const { search: headerSearch = '' } = useOutletContext() || {}
  const { students } = useStudents()
  const {
    items: announcements,
    toast,
    clearToast,
    removeItem,
    updateItem,
    showToast,
  } = useLocalCollection(ANNOUNCEMENTS_STORAGE_KEY, SEED_ANNOUNCEMENTS)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Category')
  const [statusFilter, setStatusFilter] = useState('Status')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    setSearch(headerSearch)
    setPage(1)
  }, [headerSearch])

  const stats = useMemo(() => getAnnouncementStats(announcements), [announcements])
  const dateOf = (a) => a.publishDate || a.createdAt
  const metricChanges = useMemo(
    () => ({
      total: monthOverMonthChange(announcements, () => true, dateOf),
      published: monthOverMonthChange(announcements, (a) => a.status === 'Published', dateOf),
      drafts: monthOverMonthChange(announcements, (a) => a.status === 'Draft', dateOf),
      scheduled: monthOverMonthChange(announcements, (a) => a.status === 'Scheduled', dateOf),
    }),
    [announcements],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return announcements.filter((item) => {
      const matchesSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.announcementCode?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q)
      const matchesCategory = categoryFilter === 'Category' || item.category === categoryFilter
      const matchesStatus = statusFilter === 'Status' || item.status === statusFilter
      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [announcements, search, categoryFilter, statusFilter])

  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)))
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const togglePublish = (item) => {
    if (item.status === 'Published') {
      updateItem(item.id, { status: 'Draft' })
      showToast('Announcement unpublished')
      return
    }
    const today = new Date().toISOString().slice(0, 10)
    const nextStatus =
      item.publishDate && item.publishDate > today ? 'Scheduled' : 'Published'
    updateItem(item.id, { status: nextStatus })
    showToast(nextStatus === 'Scheduled' ? 'Announcement scheduled' : 'Announcement published')
  }

  return (
    <>
      <div className="mb-[20px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
            Announcements
          </h1>
          <p className="mt-[10px] text-[13px] text-[#667085]">
            Publish hostel notices and reminders for students at {ADMIN_HOSTEL.name}.
          </p>
        </div>
        <Link
          to={APP_ROUTES.announcementNew}
          className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] hover:bg-[#001F4D]"
        >
          + Create Announcement
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Announcements" value={stats.total} change={metricChanges.total} icon="message" iconBg="#00265C" />
        <MetricCard title="Published" value={stats.published} change={metricChanges.published} icon="active" iconBg="#4CAF7A" />
        <MetricCard title="Drafts" value={stats.drafts} change={metricChanges.drafts} icon="clock" iconBg="#FF9800" />
        <MetricCard title="Scheduled" value={stats.scheduled} change={metricChanges.scheduled} icon="receipt" iconBg="#7894C8" />
      </div>

      <div className="mt-[22px] font-syne">
        <div className="mb-[14px] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bricolage text-[32px] font-medium text-[#121212]">
            Announcement List
          </h2>
          <div className="flex flex-wrap gap-[10px]">
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search"
              className="h-[38px] rounded-full border border-[#E6EAF0] bg-[#FCFCFC] px-[16px] text-[13px] outline-none focus:border-[#00265C] sm:w-[180px]"
            />
            <CustomSelect
              value={categoryFilter}
              onChange={(v) => {
                setCategoryFilter(v)
                setPage(1)
              }}
              options={['Category', ...ANNOUNCEMENT_CATEGORIES]}
            />
            <CustomSelect
              value={statusFilter}
              onChange={(v) => {
                setStatusFilter(v)
                setPage(1)
              }}
              options={['Status', ...ANNOUNCEMENT_STATUS_OPTIONS]}
            />
          </div>
        </div>

        <section className="overflow-hidden rounded-[24px] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <div className="overflow-x-auto px-[18px] pt-[18px] pb-[10px]">
            <div className="mb-[10px] hidden min-w-[1180px] grid-cols-[1.4fr_1.1fr_1fr_0.85fr_0.95fr_0.95fr_0.85fr_1.15fr] gap-x-3 px-[16px] md:grid">
              {['Title', 'Category', 'Audience', 'Priority', 'Publish', 'Expiry', 'Status', 'Action'].map(
                (label) => (
                  <span
                    key={label}
                    className={`min-w-0 text-[12px] font-bold tracking-[-0.01em] text-[#667085] ${
                      label === 'Action' ? 'text-right' : ''
                    }`}
                  >
                    {label}
                  </span>
                ),
              )}
            </div>

            <div className="flex min-w-[1180px] flex-col gap-[10px]">
              {paged.length ? (
                paged.map((item) => (
                  <div
                    key={item.id}
                    className="grid min-w-[1180px] grid-cols-[1.4fr_1.1fr_1fr_0.85fr_0.95fr_0.95fr_0.85fr_1.15fr] items-center gap-x-3 rounded-[14px] border border-[#E8EAF0] px-[16px] py-[14px]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#121212]">{item.title}</p>
                      <p className="truncate text-[11px] text-[#98A2B3]">{item.announcementCode}</p>
                    </div>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">{item.category}</span>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">
                      {resolveAudienceLabel(item, students)}
                    </span>
                    <div className="min-w-0 justify-self-start">
                      <StatusBadge status={item.priority} />
                    </div>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">
                      {formatDate(item.publishDate)}
                    </span>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">
                      {formatDate(item.expiryDate)}
                    </span>
                    <div className="min-w-0 justify-self-start">
                      <StatusBadge
                        status={isAnnouncementExpired(item) ? 'Expired' : item.status}
                      />
                    </div>
                    <div className="flex min-w-0 items-center justify-end gap-[6px]">
                      <button
                        type="button"
                        onClick={() => navigate(APP_ROUTES.announcementDetails(item.id))}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"
                        aria-label="View"
                      >
                        <Eye size={15} strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(APP_ROUTES.announcementEdit(item.id))}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"
                        aria-label="Edit"
                      >
                        <Pencil size={15} strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePublish(item)}
                        className="rounded-full border border-[#E6EAF0] px-[10px] py-[7px] text-[11px] font-semibold text-[#667085] hover:border-[#00265C] hover:text-[#00265C]"
                      >
                        {item.status === 'Published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#F04438] hover:text-[#F04438]"
                        aria-label="Delete"
                      >
                        <Trash2 size={15} strokeWidth={1.8} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[14px] border border-dashed border-[#E6EAF0] px-[16px] py-[36px] text-center text-[13px] text-[#98A2B3]">
                  No announcements found
                </div>
              )}
            </div>
          </div>
          <PaginationFooter
            page={currentPage}
            pageSize={PAGE_SIZE}
            totalCount={filtered.length}
            onPageChange={setPage}
          />
        </section>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Announcement?"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.title}" (${deleteTarget.announcementCode})? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          removeItem(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />

      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
