import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import AuthLayout from '../layouts/AuthLayout'
import Dashboard from '../pages/Dashboard'
import Students from '../pages/Students'
import StudentFormPage from '../pages/StudentFormPage'
import StudentDetailsPage from '../pages/StudentDetailsPage'
import Rooms from '../pages/Rooms'
import RoomFormPage from '../pages/RoomFormPage'
import RoomDetailsPage from '../pages/RoomDetailsPage'
import Payments from '../pages/Payments'
import PaymentFormPage from '../pages/PaymentFormPage'
import PaymentDetailsPage from '../pages/PaymentDetailsPage'
import Staff from '../pages/Staff'
import StaffFormPage from '../pages/StaffFormPage'
import StaffDetailsPage from '../pages/StaffDetailsPage'
import StaffPermissionsPage from '../pages/StaffPermissionsPage'
import Expenses from '../pages/Expenses'
import ExpenseFormPage from '../pages/ExpenseFormPage'
import ExpenseDetailsPage from '../pages/ExpenseDetailsPage'
import Dues from '../pages/Dues'
import Announcements from '../pages/Announcements'
import AnnouncementFormPage from '../pages/AnnouncementFormPage'
import AnnouncementDetailsPage from '../pages/AnnouncementDetailsPage'
import SuperAdminAlerts from '../pages/SuperAdminAlerts'
import Complaints from '../pages/Complaints'
import ComplaintFormPage from '../pages/ComplaintFormPage'
import ComplaintDetailsPage from '../pages/ComplaintDetailsPage'
import Reports from '../pages/Reports'
import Settings from '../pages/Settings'
import ContactSuperAdmin from '../pages/ContactSuperAdmin'
import Login from '../pages/Login'
import ForgotPassword from '../pages/ForgotPassword'
import ResetPassword from '../pages/ResetPassword'
import { APP_ROUTES } from '../constants/navigation'

function LegacyStudentEditRedirect() {
  const { id } = useParams()
  return <Navigate to={APP_ROUTES.studentEdit(id)} replace />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
      </Route>

      <Route element={<AdminLayout />}>
        <Route index element={<Navigate to={APP_ROUTES.dashboard} replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="students/add" element={<StudentFormPage />} />
        <Route path="students/edit/:id" element={<StudentFormPage />} />
        <Route path="students/new" element={<Navigate to={APP_ROUTES.studentNew} replace />} />
        <Route path="students/:id/edit" element={<LegacyStudentEditRedirect />} />
        <Route path="students/:id" element={<StudentDetailsPage />} />
        <Route path="staff" element={<Staff />} />
        <Route path="staff/add" element={<StaffFormPage />} />
        <Route path="staff/edit/:id" element={<StaffFormPage />} />
        <Route path="staff/:id/permissions" element={<StaffPermissionsPage />} />
        <Route path="staff/:id" element={<StaffDetailsPage />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="rooms/new" element={<RoomFormPage />} />
        <Route path="rooms/:id" element={<RoomDetailsPage />} />
        <Route path="rooms/:id/edit" element={<RoomFormPage />} />
        <Route path="payments" element={<Payments />} />
        <Route path="payments/new" element={<PaymentFormPage />} />
        <Route path="payments/:id" element={<PaymentDetailsPage />} />
        <Route path="payments/:id/edit" element={<PaymentFormPage />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="expenses/add" element={<ExpenseFormPage />} />
        <Route path="expenses/edit/:id" element={<ExpenseFormPage />} />
        <Route path="expenses/:id" element={<ExpenseDetailsPage />} />
        <Route path="dues" element={<Dues />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="announcements/add" element={<AnnouncementFormPage />} />
        <Route path="announcements/edit/:id" element={<AnnouncementFormPage />} />
        <Route path="announcements/:id" element={<AnnouncementDetailsPage />} />
        <Route path="alerts" element={<SuperAdminAlerts />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="complaints/new" element={<ComplaintFormPage />} />
        <Route path="complaints/:id" element={<ComplaintDetailsPage />} />
        <Route path="complaints/:id/edit" element={<ComplaintFormPage />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="contact-super-admin" element={<ContactSuperAdmin />} />
      </Route>

      <Route path="*" element={<Navigate to={APP_ROUTES.login} replace />} />
    </Routes>
  )
}