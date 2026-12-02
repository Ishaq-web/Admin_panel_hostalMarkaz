import { Link } from 'react-router-dom'
import { Printer } from 'lucide-react'
import PageBackHeader from '../common/PageBackHeader'
import StatusBadge from '../common/StatusBadge'
import { formatCurrency, formatDate } from '../../services/studentService'

function InfoField({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] font-medium text-[#98A2B3]">{label}</p>
      <p className="mt-[8px] break-words text-[14px] font-semibold text-[#121212]">
        {value || '—'}
      </p>
    </div>
  )
}

function SectionTitle({ children }) {
  return (
    <h3 className="mb-[14px] text-[13px] font-semibold tracking-[-0.01em] text-[#00265C]">
      {children}
    </h3>
  )
}

export default function StudentDetails({
  open = true,
  asPage = false,
  student,
  backTo,
  editTo,
  onClose,
  onEdit,
}) {
  if ((!asPage && !open) || !student) return null

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=900,height=1000')
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Student Profile - ${student.fullName}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #121212; padding: 32px; }
            h1 { margin: 0 0 4px; font-size: 24px; }
            h2 { margin: 24px 0 10px; font-size: 16px; color: #00265C; border-bottom: 1px solid #EEF0F4; padding-bottom: 6px; }
            .muted { color: #667085; font-size: 13px; margin-bottom: 20px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; }
            .label { font-size: 12px; color: #98A2B3; margin-bottom: 2px; }
            .value { font-size: 14px; font-weight: 600; margin-bottom: 8px; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; }
            .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; background: #EEF4FF; color: #00265C; font-size: 12px; font-weight: 700; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1>Hostel Markaz</h1>
              <div class="muted">Student Profile Report</div>
            </div>
            <div class="badge">${student.studentId}</div>
          </div>
          <h2>Personal Information</h2>
          <div class="grid">
            <div><div class="label">Full Name</div><div class="value">${student.fullName}</div></div>
            <div><div class="label">Father Name</div><div class="value">${student.fatherName || '—'}</div></div>
            <div><div class="label">Gender</div><div class="value">${student.gender || '—'}</div></div>
            <div><div class="label">Date of Birth</div><div class="value">${formatDate(student.dateOfBirth)}</div></div>
            <div><div class="label">CNIC / B-Form</div><div class="value">${student.cnic || '—'}</div></div>
            <div><div class="label">Email</div><div class="value">${student.email || '—'}</div></div>
            <div><div class="label">Phone</div><div class="value">${student.phone || '—'}</div></div>
            <div><div class="label">City</div><div class="value">${student.city || '—'}</div></div>
            <div><div class="label">Address</div><div class="value">${student.permanentAddress || '—'}</div></div>
          </div>
          <h2>Guardian Information</h2>
          <div class="grid">
            <div><div class="label">Guardian Name</div><div class="value">${student.guardianName || '—'}</div></div>
            <div><div class="label">Relationship</div><div class="value">${student.relationship || '—'}</div></div>
            <div><div class="label">Guardian Phone</div><div class="value">${student.guardianPhone || '—'}</div></div>
            <div><div class="label">Alternate Contact</div><div class="value">${student.alternateContact || '—'}</div></div>
          </div>
          <h2>Academic Information</h2>
          <div class="grid">
            <div><div class="label">Institution</div><div class="value">${student.institution || '—'}</div></div>
            <div><div class="label">Department</div><div class="value">${student.department || '—'}</div></div>
            <div><div class="label">Degree</div><div class="value">${student.degree || '—'}</div></div>
            <div><div class="label">Registration No.</div><div class="value">${student.registrationNumber || '—'}</div></div>
            <div><div class="label">Session</div><div class="value">${student.academicSession || '—'}</div></div>
          </div>
          <h2>Hostel & Room Details</h2>
          <div class="grid">
            <div><div class="label">Hostel</div><div class="value">${student.hostelName || '—'}</div></div>
            <div><div class="label">Room</div><div class="value">${student.roomNumber || '—'}</div></div>
            <div><div class="label">Bed</div><div class="value">${student.bedNumber || '—'}</div></div>
            <div><div class="label">Accommodation</div><div class="value">${student.accommodationType || '—'}</div></div>
          </div>
          <h2>Fee Information</h2>
          <div class="grid">
            <div><div class="label">Monthly Fee</div><div class="value">${formatCurrency(student.monthlyFee)}</div></div>
            <div><div class="label">Security Deposit</div><div class="value">${formatCurrency(student.securityDeposit)}</div></div>
            <div><div class="label">Initial Payment</div><div class="value">${formatCurrency(student.initialPayment)}</div></div>
            <div><div class="label">Remaining Balance</div><div class="value">${formatCurrency(student.remainingBalance)}</div></div>
            <div><div class="label">Fee Status</div><div class="value">${student.feeStatus || '—'}</div></div>
            <div><div class="label">Due Date</div><div class="value">${formatDate(student.paymentDueDate)}</div></div>
          </div>
          <h2>Admission Information</h2>
          <div class="grid">
            <div><div class="label">Admission Date</div><div class="value">${formatDate(student.admissionDate)}</div></div>
            <div><div class="label">Expected Check-out</div><div class="value">${formatDate(student.expectedCheckoutDate)}</div></div>
            <div><div class="label">Student Status</div><div class="value">${student.status || '—'}</div></div>
            <div><div class="label">Emergency Contact</div><div class="value">${student.emergencyContact || '—'}</div></div>
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
  }

  const body = (
    <>
      <PageBackHeader title="Student Details" backTo={backTo} onBack={onClose} />
      <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px] text-[#667085]">
          ID:{' '}
          <span className="font-semibold text-[#121212]">{student.studentId}</span>
          {' · '}
          {student.fullName}
        </p>
        <div className="flex flex-wrap items-center gap-[8px]">
          <StatusBadge status={student.status} />
          <StatusBadge status={student.feeStatus} />
        </div>
      </div>

        <div className="mt-[20px] space-y-[14px]">
          <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
            <SectionTitle>Personal Information</SectionTitle>
            <div className="grid grid-cols-1 gap-x-[16px] gap-y-[18px] sm:grid-cols-2">
              <InfoField label="Father Name" value={student.fatherName} />
              <InfoField label="Gender" value={student.gender} />
              <InfoField label="Date of Birth" value={formatDate(student.dateOfBirth)} />
              <InfoField label="CNIC / B-Form" value={student.cnic} />
              <InfoField label="Email" value={student.email} />
              <InfoField label="Phone" value={student.phone} />
              <InfoField label="City" value={student.city} />
              <InfoField label="Permanent Address" value={student.permanentAddress} />
            </div>
          </div>

          <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
            <SectionTitle>Guardian Information</SectionTitle>
            <div className="grid grid-cols-1 gap-x-[16px] gap-y-[18px] sm:grid-cols-2">
              <InfoField label="Guardian Name" value={student.guardianName} />
              <InfoField label="Relationship" value={student.relationship} />
              <InfoField label="Guardian Phone" value={student.guardianPhone} />
              <InfoField label="Alternate Contact" value={student.alternateContact} />
              <div className="sm:col-span-2">
                <InfoField label="Guardian Address" value={student.guardianAddress} />
              </div>
            </div>
          </div>

          <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
            <SectionTitle>Academic Information</SectionTitle>
            <div className="grid grid-cols-1 gap-x-[16px] gap-y-[18px] sm:grid-cols-2">
              <InfoField label="Institution" value={student.institution} />
              <InfoField label="Department" value={student.department} />
              <InfoField label="Degree / Program" value={student.degree} />
              <InfoField label="Registration Number" value={student.registrationNumber} />
              <InfoField label="Academic Session" value={student.academicSession} />
            </div>
          </div>

          <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
            <SectionTitle>Hostel & Room Details</SectionTitle>
            <div className="grid grid-cols-1 gap-x-[16px] gap-y-[18px] sm:grid-cols-2">
              <InfoField label="Assigned Hostel" value={student.hostelName} />
              <InfoField label="Room Number" value={student.roomNumber} />
              <InfoField label="Bed Number" value={student.bedNumber} />
              <InfoField label="Accommodation Type" value={student.accommodationType} />
            </div>
          </div>

          <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
            <SectionTitle>Fee Information</SectionTitle>
            <div className="grid grid-cols-1 gap-x-[16px] gap-y-[18px] sm:grid-cols-2">
              <InfoField label="Monthly Hostel Fee" value={formatCurrency(student.monthlyFee)} />
              <InfoField label="Security Deposit" value={formatCurrency(student.securityDeposit)} />
              <InfoField label="Initial Payment" value={formatCurrency(student.initialPayment)} />
              <InfoField label="Remaining Balance" value={formatCurrency(student.remainingBalance)} />
              <InfoField label="Payment Due Date" value={formatDate(student.paymentDueDate)} />
              <InfoField label="Fee Status" value={student.feeStatus} />
            </div>
          </div>

          <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
            <SectionTitle>Admission Information</SectionTitle>
            <div className="grid grid-cols-1 gap-x-[16px] gap-y-[18px] sm:grid-cols-2">
              <InfoField label="Admission Date" value={formatDate(student.admissionDate)} />
              <InfoField
                label="Expected Check-out"
                value={formatDate(student.expectedCheckoutDate)}
              />
              <InfoField label="Student Status" value={student.status} />
              <InfoField label="Emergency Contact" value={student.emergencyContact} />
              <InfoField label="Medical Notes" value={student.medicalNotes} />
              <InfoField label="Special Instructions" value={student.specialInstructions} />
            </div>
          </div>
        </div>

        <div className="mt-[22px] grid grid-cols-1 gap-[12px] sm:grid-cols-3">
          {backTo ? (
            <Link
              to={backTo}
              className="inline-flex items-center justify-center rounded-full border border-[#121212] bg-white px-[16px] py-[12px] text-[13px] font-semibold text-[#121212] transition-colors hover:bg-[#F5F6F8]"
            >
              Back
            </Link>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#121212] bg-white px-[16px] py-[12px] text-[13px] font-semibold text-[#121212] transition-colors hover:bg-[#F5F6F8]"
            >
              Close
            </button>
          )}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-[8px] rounded-full border border-[#E6EAF0] bg-white px-[16px] py-[12px] text-[13px] font-semibold text-[#344054] transition-colors hover:border-[#00265C] hover:text-[#00265C]"
          >
            <Printer size={15} strokeWidth={1.8} />
            Print Profile
          </button>
          {editTo ? (
            <Link
              to={editTo}
              className="inline-flex items-center justify-center rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D]"
            >
              Edit Student
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onEdit?.(student)}
              className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D]"
            >
              Edit Student
            </button>
          )}
        </div>
    </>
  )

  // Dedicated page only — never open as a dialogue overlay.
  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      {body}
    </div>
  )
}
