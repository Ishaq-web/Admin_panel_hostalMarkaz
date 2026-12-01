export const stats = [
  {
    id: 'total-students',
    title: 'Total Students',
    value: '148',
    change: '+12%',
    iconBg: '#00265C',
    icon: 'users',
    bars: [18, 30, 24, 40, 34],
    barColor: '#00265C',
  },
  {
    id: 'occupied-rooms',
    title: 'Occupied Rooms',
    value: '62',
    change: '+08%',
    iconBg: '#FF9800',
    icon: 'bed',
    bars: [20, 34, 26, 42, 36],
    barColor: '#FF9800',
  },
  {
    id: 'monthly-collection',
    title: 'Monthly Collection',
    value: 'PKR 420k',
    change: '+15%',
    iconBg: '#4CAF7A',
    icon: 'wallet',
    bars: [16, 28, 22, 38, 32],
    barColor: '#4CAF7A',
  },
  {
    id: 'pending-dues',
    title: 'Pending Dues',
    value: 'PKR 86k',
    change: '+06%',
    iconBg: '#EF8580',
    icon: 'receipt',
    bars: [14, 26, 20, 36, 30],
    barColor: '#EF8580',
  },
  {
    id: 'open-complaints',
    title: 'Open Complaints',
    value: '09',
    change: '+04%',
    iconBg: '#9783D2',
    icon: 'message',
    bars: [12, 24, 18, 34, 28],
    barColor: '#9783D2',
  },
  {
    id: 'available-beds',
    title: 'Available Beds',
    value: '27',
    change: '+10%',
    iconBg: '#7894C8',
    icon: 'home',
    bars: [18, 30, 24, 40, 34],
    barColor: '#7894C8',
  },
]

export const recentPayments = [
  { student: 'Ahmed Khan', room: 'A-204', amount: 'PKR 12,000', status: 'Paid' },
  { student: 'Sara Ali', room: 'B-112', amount: 'PKR 10,500', status: 'Pending' },
  { student: 'Hassan Raza', room: 'C-301', amount: 'PKR 12,000', status: 'Paid' },
  { student: 'Fatima Noor', room: 'A-118', amount: 'PKR 9,800', status: 'Pending' },
  { student: 'Usman Malik', room: 'B-220', amount: 'PKR 12,000', status: 'Paid' },
]

export const recentComplaints = [
  { student: 'Bilal Ahmed', issue: 'AC not working', room: 'A-204', status: 'Open' },
  { student: 'Hina Shah', issue: 'Water leakage', room: 'B-105', status: 'Pending' },
  { student: 'Omar Farooq', issue: 'Wi-Fi downtime', room: 'C-210', status: 'Open' },
  { student: 'Ayesha Khan', issue: 'Broken locker', room: 'A-118', status: 'Resolved' },
  { student: 'Zain Ali', issue: 'Noise complaint', room: 'B-301', status: 'Pending' },
]

export const roomOccupancy = [
  { floor: 'Floor 1', occupied: 28, total: 32, status: 'High' },
  { floor: 'Floor 2', occupied: 22, total: 30, status: 'Medium' },
  { floor: 'Floor 3', occupied: 12, total: 27, status: 'Low' },
]
