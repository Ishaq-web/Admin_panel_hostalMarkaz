import {
  PERMISSION_ACTIONS,
  PERMISSION_MODULES,
  createEmptyPermissions,
  getDefaultPermissionsForRole,
} from '../../constants/staffConfig'

export default function PermissionsMatrix({
  permissions,
  role,
  onChange,
  disabled = false,
}) {
  const value = permissions || createEmptyPermissions()

  const toggle = (module, action) => {
    if (disabled) return
    const next = {
      ...value,
      [module]: {
        ...value[module],
        [action]: !value[module]?.[action],
      },
    }
    onChange?.(next)
  }

  const applyRolePreset = () => {
    if (disabled) return
    onChange?.(getDefaultPermissionsForRole(role || 'Custom Role'))
  }

  return (
    <div className="rounded-[20px] border border-[#EEF0F4] px-[16px] py-[16px]">
      <div className="mb-[12px] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[13px] font-semibold text-[#00265C]">Access Permissions</h3>
          <p className="mt-[4px] text-[12px] text-[#667085]">
            Configure View / Create / Edit / Delete per module. Stored with the staff record —
            not enforced as security until staff login is implemented.
          </p>
        </div>
        <button
          type="button"
          onClick={applyRolePreset}
          disabled={disabled}
          className="rounded-full border border-[#E6EAF0] px-[12px] py-[8px] text-[12px] font-semibold text-[#344054] hover:border-[#00265C] hover:text-[#00265C] disabled:opacity-60"
        >
          Apply role preset
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[560px] w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#EEF0F4]">
              <th className="py-[10px] pr-[12px] text-[12px] font-bold tracking-[-0.01em] text-[#667085]">Module</th>
              {PERMISSION_ACTIONS.map((action) => (
                <th
                  key={action}
                  className="px-[8px] py-[10px] text-center text-[12px] font-bold tracking-[-0.01em] capitalize text-[#667085]"
                >
                  {action}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSION_MODULES.map((module) => (
              <tr key={module} className="border-b border-[#F3F4F6] last:border-0">
                <td className="py-[12px] pr-[12px] text-[13px] font-semibold text-[#121212]">
                  {module}
                </td>
                {PERMISSION_ACTIONS.map((action) => (
                  <td key={action} className="px-[8px] py-[12px] text-center">
                    <input
                      type="checkbox"
                      checked={Boolean(value[module]?.[action])}
                      onChange={() => toggle(module, action)}
                      disabled={disabled}
                      className="h-[16px] w-[16px] accent-[#00265C]"
                      aria-label={`${module} ${action}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
