import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { homeByRole } from "./roleRoutes";
import useAuth from "@/hooks/useAuth";
import DashboardLayout from "@/components/layout/DashboardLayout";

import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/features/auth/LoginPage";
import RegisterPage from "@/features/auth/RegisterPage";
import PresentationPage from "@/features/presentation/PresentationPage";
import NotFound from "@/pages/NotFound";
import Unauthorized from "@/pages/Unauthorized";

import PatientDashboard from "@/features/patient/pages/PatientDashboard";
import BookAppointment from "@/features/patient/pages/BookAppointment";
import MyAppointments from "@/features/patient/pages/MyAppointments";
import MyPrescriptions from "@/features/patient/pages/MyPrescriptions";
import PatientProfile from "@/features/patient/pages/PatientProfile";

import DoctorDashboard from "@/features/doctor/pages/DoctorDashboard";
import TodaysAppointments from "@/features/doctor/pages/TodaysAppointments";
import WritePrescription from "@/features/doctor/pages/WritePrescription";
import PatientHistory from "@/features/doctor/pages/PatientHistory";
import DoctorProfile from "@/features/doctor/pages/DoctorProfile";

import AdminDashboard from "@/features/admin/pages/AdminDashboard";
import DoctorAttendance from "@/features/admin/pages/DoctorAttendance";
import Finance from "@/features/admin/pages/Finance";
import Pharmacy from "@/features/admin/pages/Pharmacy";
import ManageDoctors from "@/features/admin/pages/ManageDoctors";
import ManageStaff from "@/features/admin/pages/ManageStaff";

function Home() {
  const { user } = useAuth();
  return user ? <Navigate to={homeByRole[user.role]} replace /> : <LandingPage />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/presentation" element={<PresentationPage />} />

      <Route
        path="/patient"
        element={
          <ProtectedRoute roles={["patient"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<PatientDashboard />} />
        <Route path="book" element={<BookAppointment />} />
        <Route path="appointments" element={<MyAppointments />} />
        <Route path="prescriptions" element={<MyPrescriptions />} />
        <Route path="profile" element={<PatientProfile />} />
      </Route>

      <Route
        path="/doctor"
        element={
          <ProtectedRoute roles={["doctor"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DoctorDashboard />} />
        <Route path="appointments" element={<TodaysAppointments />} />
        <Route path="prescribe" element={<WritePrescription />} />
        <Route path="history" element={<PatientHistory />} />
        <Route path="profile" element={<DoctorProfile />} />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["admin"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="attendance" element={<DoctorAttendance />} />
        <Route path="finance" element={<ProtectedRoute roles={["admin"]} staff={["all", "finance"]}><Finance /></ProtectedRoute>} />
        <Route path="pharmacy" element={<ProtectedRoute roles={["admin"]} staff={["all", "pharmacy"]}><Pharmacy /></ProtectedRoute>} />
        <Route path="doctors" element={<ProtectedRoute roles={["admin"]} staff={["all"]}><ManageDoctors /></ProtectedRoute>} />
        <Route path="staff" element={<ProtectedRoute roles={["admin"]} staff={["all"]}><ManageStaff /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
