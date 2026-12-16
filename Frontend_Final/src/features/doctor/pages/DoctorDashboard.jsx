import { CalendarClock, CheckCircle2, Hourglass, UserX } from "lucide-react";
import StatCard from "@/components/common/StatCard";
import Card from "@/components/common/Card";
import Loader from "@/components/common/Loader";
import AppointmentTable from "../components/AppointmentTable";
import useAppointments from "@/hooks/useAppointments";

export default function DoctorDashboard() {
  const { todays, loading } = useAppointments();
  if (loading) return <Loader />;

  const count = (s) => todays.filter((a) => a.status === s).length;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Appointments today" value={todays.length} icon={CalendarClock} />
        <StatCard label="Waiting" value={count("Booked")} icon={Hourglass} tone="bg-amber-100 text-amber-700" />
        <StatCard label="Consulted" value={count("Consulted")} icon={CheckCircle2} tone="bg-green-100 text-green-700" />
        <StatCard label="Cancelled" value={count("Cancelled")} icon={UserX} tone="bg-red-100 text-red-600" />
      </div>
      <Card title="Today's appointments">
        <AppointmentTable appointments={todays} />
      </Card>
    </div>
  );
}
