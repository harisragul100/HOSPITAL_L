import { useState } from "react";
import { LogOut, Cross } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import MiniCalendar from "./MiniCalendar";
import TodayPatientsList from "@/features/doctor/components/TodayPatientsList";
import useAuth from "@/hooks/useAuth";
import useAppointments from "@/hooks/useAppointments";
import { todayISO } from "@/utils/formatDate";
import { HOSPITAL } from "@/utils/constants";

export default function DarkSidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { mine } = useAppointments();
  const [selectedDate, setSelectedDate] = useState(todayISO());

  // Days with at least one live appointment get a dot in the calendar
  const markers = [...new Set(mine.filter((a) => a.status !== "Cancelled").map((a) => a.date))];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4 text-white">
      <div className="flex items-center gap-2 px-1">
        <span className="rounded-xl bg-primary p-2">
          <Cross size={18} />
        </span>
        <span className="text-lg font-semibold">{HOSPITAL.name}</span>
      </div>

      <Sidebar onNavigate={onNavigate} />

      {user.role === "doctor" && (
        <>
          <MiniCalendar selected={selectedDate} onSelect={setSelectedDate} markers={markers} />
          <TodayPatientsList date={selectedDate} />
        </>
      )}

      <button
        onClick={handleLogout}
        className="mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-400 hover:bg-white/10 hover:text-white"
      >
        <LogOut size={18} /> Log out
      </button>
    </div>
  );
}
