import { Check, X } from "lucide-react";
import Avatar from "@/components/common/Avatar";
import useAppointments from "@/hooks/useAppointments";
import { formatDate, timeToMinutes, todayISO } from "@/utils/formatDate";

// Patients of the date picked in the calendar (default: today)
export default function TodayPatientsList({ date = todayISO() }) {
  const { mine } = useAppointments();
  const isToday = date === todayISO();
  const list = mine
    .filter((a) => a.date === date)
    .sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));

  return (
    <div>
      <div className="mb-3 rounded-2xl bg-white/10 px-4 py-3 text-sm">
        <span className="text-2xl font-light text-primary-light">{list.length}</span>{" "}
        {isToday ? "patients today" : `patients on ${formatDate(date)}`}
      </div>
      <ul className="space-y-3">
        {list.length === 0 && (
          <li className="px-2 text-sm text-gray-500">{isToday ? "No appointments today." : "No appointments on this day."}</li>
        )}
        {list.map((a) => (
          <li key={a.id} className="flex items-center gap-3 px-1">
            <Avatar name={a.patientName} dark />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{a.patientName}</p>
              <p className="truncate text-xs text-gray-400">{a.reason}</p>
            </div>
            {a.status === "Consulted" ? (
              <span className="rounded-full bg-accent-green p-1 text-white"><Check size={12} /></span>
            ) : a.status === "Cancelled" ? (
              <span className="rounded-full bg-red-500 p-1 text-white"><X size={12} /></span>
            ) : (
              <span className="text-xs text-gray-400">{a.time.replace(" ", "\u00A0")}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
