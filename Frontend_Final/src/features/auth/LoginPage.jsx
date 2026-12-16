import { Navigate } from "react-router-dom";
import { CalendarCheck, Pill, Users } from "lucide-react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import Footer from "@/components/layout/Footer";
import LoginForm from "./LoginForm";
import useAuth from "@/hooks/useAuth";
import { homeByRole } from "@/routes/roleRoutes";

export default function LoginPage() {
  const { user } = useAuth();
  if (user) return <Navigate to={homeByRole[user.role]} replace />;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicNavbar />
      <main className="flex-1 bg-gradient-to-r from-white via-white to-primary-soft">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 md:text-5xl">
              Your hospital, all in one place
            </h1>
            <p className="mt-4 max-w-md text-gray-600">
              Patients book doctors and view prescriptions. Doctors run their day.
              Staff manage finance, pharmacy and attendance.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-gray-700">
              <li className="flex items-center gap-3"><CalendarCheck className="text-primary" size={20} /> Same-day appointments with available doctors</li>
              <li className="flex items-center gap-3"><Pill className="text-primary" size={20} /> Prescriptions saved to your account</li>
              <li className="flex items-center gap-3"><Users className="text-primary" size={20} /> Live doctor attendance for hospital staff</li>
            </ul>
          </div>

          <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-7 shadow-xl">
            <h2 className="mb-5 text-xl font-semibold">Welcome back</h2>
            <LoginForm />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
