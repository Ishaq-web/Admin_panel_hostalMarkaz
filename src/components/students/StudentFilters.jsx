import { RotateCcw, Search } from 'lucide-react'
import CustomSelect from '../common/CustomSelect'
import {
  FEE_STATUS_OPTIONS,
  STUDENT_STATUS_OPTIONS,
} from '../../data/hostelsRooms'

export default function StudentFilters({
  filters,
  hostelOptions = [],
  roomOptions = [],
  onChange,
  onReset,
}) {
  const update = (key, value) => onChange({ ...filters, [key]: value })

  return (
    <div className="flex flex-wrap items-center gap-[10px]">
      <label className="relative block w-full min-w-[200px] sm:w-[220px]">
        <Search
          size={15}
          className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2 text-[#9AA1B2]"
        />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => update('search', e.target.value)}
          placeholder="Search"
          className="h-[38px] w-full rounded-full border border-[#E6EAF0] bg-[#FCFCFC] pr-[16px] pl-[40px] font-syne text-[13px] text-[#121212] outline-none placeholder:text-[#9AA1B2] focus:border-[#00265C] focus:shadow-[0_0_0_3px_rgba(0,38,92,0.08)]"
        />
      </label>

      <CustomSelect
        value={filters.hostel || 'Hostel'}
        onChange={(value) => update('hostel', value === 'Hostel' ? '' : value)}
        options={['Hostel', ...hostelOptions]}
        size="md"
        searchable={hostelOptions.length > 8}
        aria-label="Filter by hostel"
      />

      <CustomSelect
        value={filters.room || 'Room'}
        onChange={(value) => update('room', value === 'Room' ? '' : value)}
        options={['Room', ...roomOptions]}
        size="md"
        searchable={roomOptions.length > 8}
        aria-label="Filter by room"
      />

      <CustomSelect
        value={filters.status || 'Status'}
        onChange={(value) => update('status', value === 'Status' ? '' : value)}
        options={['Status', ...STUDENT_STATUS_OPTIONS]}
        size="md"
        aria-label="Filter by status"
      />

      <CustomSelect
        value={filters.feeStatus || 'Fee'}
        onChange={(value) => update('feeStatus', value === 'Fee' ? '' : value)}
        options={['Fee', ...FEE_STATUS_OPTIONS]}
        size="md"
        aria-label="Filter by fee status"
      />

      <button
        type="button"
        onClick={onReset}
        title="Reset filters"
        className="inline-flex h-[38px] items-center justify-center gap-[6px] rounded-full border border-[#E6EAF0] bg-white px-[14px] text-[12px] font-semibold text-[#667085] transition-colors hover:border-[#00265C] hover:text-[#00265C]"
      >
        <RotateCcw size={14} />
        Reset
      </button>
    </div>
  )
}
