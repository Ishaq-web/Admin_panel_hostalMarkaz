export default function StatusBadge({ status }) {
  const styles = {
    Paid: 'bg-[#EAF8F0] text-[#12B76A]',
    Active: 'bg-[#EAF8F0] text-[#12B76A]',
    Resolved: 'bg-[#EAF8F0] text-[#12B76A]',
    Available: 'bg-[#EAF8F0] text-[#12B76A]',
    Partial: 'bg-[#FFF4E5] text-[#F59E0B]',
    Pending: 'bg-[#FFF4E5] text-[#F59E0B]',
    Inactive: 'bg-[#FFF4E5] text-[#F59E0B]',
    Medium: 'bg-[#FFF4E5] text-[#F59E0B]',
    'In Progress': 'bg-[#FFF4E5] text-[#F59E0B]',
    Unpaid: 'bg-[#FDECEC] text-[#F04438]',
    Overdue: 'bg-[#FDECEC] text-[#F04438]',
    Open: 'bg-[#FDECEC] text-[#F04438]',
    High: 'bg-[#FDECEC] text-[#F04438]',
    Failed: 'bg-[#FDECEC] text-[#F04438]',
    Full: 'bg-[#FDECEC] text-[#F04438]',
    'Checked Out': 'bg-[#EEF4FF] text-[#00265C]',
    Low: 'bg-[#EEF4FF] text-[#3B82F6]',
    Maintenance: 'bg-[#EEF4FF] text-[#00265C]',
    Approved: 'bg-[#EAF8F0] text-[#12B76A]',
    Rejected: 'bg-[#FDECEC] text-[#F04438]',
    'On Leave': 'bg-[#EEF4FF] text-[#00265C]',
    Suspended: 'bg-[#FDECEC] text-[#F04438]',
    'Partially Paid': 'bg-[#FFF4E5] text-[#F59E0B]',
    Published: 'bg-[#EAF8F0] text-[#12B76A]',
    Draft: 'bg-[#FFF4E5] text-[#F59E0B]',
    Scheduled: 'bg-[#EEF4FF] text-[#00265C]',
    Expired: 'bg-[#F3F4F6] text-[#667085]',
    Normal: 'bg-[#EEF4FF] text-[#3B82F6]',
    Important: 'bg-[#FFF4E5] text-[#F59E0B]',
    Urgent: 'bg-[#FDECEC] text-[#F04438]',
  }

  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-[8px] py-[2px] text-[11px] leading-none font-semibold whitespace-nowrap ${
        styles[status] || 'bg-[#F3F4F6] text-[#667085]'
      }`}
    >
      {status}
    </span>
  )
}
