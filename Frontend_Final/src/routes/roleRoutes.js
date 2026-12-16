import {
  LayoutDashboard, CalendarPlus, CalendarCheck, Pill, UserRound,
  ClipboardList, FilePlus2, Users, Wallet, Stethoscope, UserCog, CalendarClock,
} from "lucide-react";

export const homeByRole = { patient: "/patient", doctor: "/doctor", admin: "/admin" };

// `staff` limits an admin link to certain staff types (finance / pharmacy / all)
export const navByRole = {
  patient: [
    { to: "/patient", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/patient/book", label: "Book appointment", icon: CalendarPlus },
    { to: "/patient/appointments", label: "My appointments", icon: CalendarCheck },
    { to: "/patient/prescriptions", label: "My prescriptions", icon: Pill },
    { to: "/patient/profile", label: "Profile", icon: UserRound },
  ],
  doctor: [
    { to: "/doctor", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/doctor/appointments", label: "Today's appointments", icon: CalendarClock },
    { to: "/doctor/prescribe", label: "Write prescription", icon: FilePlus2 },
    { to: "/doctor/history", label: "Patient history", icon: ClipboardList },
    { to: "/doctor/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/attendance", label: "Doctor attendance", icon: Users },
    { to: "/admin/finance", label: "Finance", icon: Wallet, staff: ["all", "finance"] },
    { to: "/admin/pharmacy", label: "Pharmacy", icon: Pill, staff: ["all", "pharmacy"] },
    { to: "/admin/doctors", label: "Manage doctors", icon: Stethoscope, staff: ["all"] },
    { to: "/admin/staff", label: "Manage staff", icon: UserCog, staff: ["all"] },
  ],
};
