import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import PageBackHeader from '../components/common/PageBackHeader'
import PermissionsMatrix from '../components/staff/PermissionsMatrix'
import { APP_ROUTES } from '../constants/navigation'
import { SEED_STAFF, STAFF_STORAGE_KEY } from '../data/staff'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { normalizePermissions, resolveRoleLabel } from '../services/staffService'

export default function StaffPermissionsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    items: staffList,
    toast,
    clearToast,
    updateItem,
    showToast,
  } = useLocalCollection(STAFF_STORAGE_KEY, SEED_STAFF)

  const staff = useMemo(() => staffList.find((item) => item.id === id) || null, [staffList, id])
  const [permissions, setPermissions] = useState(null)

  useEffect(() => {
    if (!staff) return
    setPermissions(normalizePermissions(staff.permissions, staff.role))
  }, [staff])

  if (!staff) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Staff not found</h1>
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.staff)}
          className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold"
        >
          Back to Staff
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
        <PageBackHeader
          title="Manage Permissions"
          backTo={APP_ROUTES.staffDetails(staff.id)}
          onBack={() => navigate(APP_ROUTES.staffDetails(staff.id))}
        />
        <p className="-mt-[8px] mb-[16px] text-[13px] text-[#667085]">
          {staff.fullName} · {resolveRoleLabel(staff)} · {staff.staffCode}
        </p>

        {permissions ? (
          <PermissionsMatrix
            permissions={permissions}
            role={staff.role}
            onChange={setPermissions}
          />
        ) : null}

        <div className="mt-[18px] grid grid-cols-2 gap-[12px]">
          <Link
            to={APP_ROUTES.staffDetails(staff.id)}
            className="inline-flex items-center justify-center rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={() => {
              updateItem(staff.id, {
                permissions: normalizePermissions(permissions, staff.role),
              })
              showToast('Permissions updated')
              navigate(APP_ROUTES.staffDetails(staff.id))
            }}
            className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)]"
          >
            Save Permissions
          </button>
        </div>
      </div>
      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
