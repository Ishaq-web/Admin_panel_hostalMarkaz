import { Link } from 'react-router-dom'
import PageBackHeader from '../common/PageBackHeader'
import StatusBadge from '../common/StatusBadge'
import PermissionsMatrix from './PermissionsMatrix'
import { formatCurrency, formatDate, resolveRoleLabel } from '../../services/staffService'

function InfoField({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] font-medium text-[#98A2B3]">{label}</p>
      <p className="mt-[8px] break-words text-[14px] font-semibold text-[#121212]">{value || '—'}</p>
    </div>
  )
}

function SectionTitle({ children }) {
  return <h3 className="mb-[14px] text-[13px] font-semibold tracking-[-0.01em] text-[#00265C]">{children}</h3>
}

export default function StaffDetails({ staff, backTo, editTo, permissionsTo, onClose }) {
  if (!staff) return null

  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      <PageBackHeader title="Staff Details" backTo={backTo} onBack={onClose} />
      <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-[12px]">
          {staff.profilePhoto ? (
            <img src={staff.profilePhoto} alt="" className="h-[48px] w-[48px] rounded-full object-cover" />
          ) : (
            <span className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-[#00265C] text-[13px] font-semibold text-white">
              {String(staff.fullName || 'S')
                .split(' ')
                .slice(0, 2)
                .map((p) => p[0])
                .join('')
                .toUpperCase()}
            </span>
          )}
          <div>
            <p className="text-[15px] text-[#667085]">
              ID: <span className="font-semibold text-[#121212]">{staff.staffCode}</span>
              {' · '}
              {staff.fullName}
            </p>
            <p className="mt-[4px] text-[12px] text-[#98A2B3]">
              {resolveRoleLabel(staff)} · {staff.designation}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-[8px]">
          <StatusBadge status={staff.status} />
          <StatusBadge status={staff.accountStatus} />
        </div>
      </div>

      <div className="space-y-[14px]">
        <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
          <SectionTitle>Personal Information</SectionTitle>
          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2">
            <InfoField label="Father Name" value={staff.fatherName} />
            <InfoField label="Gender" value={staff.gender} />
            <InfoField label="Date of Birth" value={formatDate(staff.dateOfBirth)} />
            <InfoField label="CNIC" value={staff.cnic} />
            <InfoField label="Phone" value={staff.phone} />
            <InfoField label="Email" value={staff.email} />
            <div className="sm:col-span-2">
              <InfoField label="Address" value={staff.address} />
            </div>
          </div>
        </div>

        <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
          <SectionTitle>Employment Details</SectionTitle>
          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2">
            <InfoField label="Role" value={resolveRoleLabel(staff)} />
            <InfoField label="Designation" value={staff.designation} />
            <InfoField label="Department" value={staff.department} />
            <InfoField label="Assigned Hostel" value={staff.hostelName} />
            <InfoField label="Joining Date" value={formatDate(staff.joiningDate)} />
            <InfoField label="Employment Type" value={staff.employmentType} />
            <InfoField label="Salary" value={formatCurrency(staff.salary)} />
            <InfoField label="Salary Cycle" value={staff.salaryCycle} />
            <InfoField label="Username" value={staff.username} />
            <InfoField label="Account Status" value={staff.accountStatus} />
          </div>
        </div>

        <PermissionsMatrix permissions={staff.permissions} role={staff.role} disabled />
      </div>

      <div className="mt-[22px] grid grid-cols-1 gap-[12px] sm:grid-cols-3">
        {backTo ? (
          <Link
            to={backTo}
            className="inline-flex items-center justify-center rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold"
          >
            Back
          </Link>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold"
          >
            Back
          </button>
        )}
        {permissionsTo ? (
          <Link
            to={permissionsTo}
            className="inline-flex items-center justify-center rounded-full border border-[#E6EAF0] px-[16px] py-[12px] text-[13px] font-semibold text-[#344054] hover:border-[#00265C] hover:text-[#00265C]"
          >
            Manage Permissions
          </Link>
        ) : (
          <span />
        )}
        {editTo ? (
          <Link
            to={editTo}
            className="inline-flex items-center justify-center rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)]"
          >
            Edit Staff
          </Link>
        ) : null}
      </div>
    </div>
  )
}
