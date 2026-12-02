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
  }

  return (
    <span
      className={`inline-flex rounded-full px-[12px] py-[4px] text-[12px] font-semibold ${
        styles[status] || 'bg-[#F3F4F6] text-[#667085]'
      }`}
    >
      {status}
    </span>
  )
}
