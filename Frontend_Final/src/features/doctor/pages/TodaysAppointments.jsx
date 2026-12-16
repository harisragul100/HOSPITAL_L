import Card from "@/components/common/Card";
import Loader from "@/components/common/Loader";
import AppointmentTable from "../components/AppointmentTable";
import useAppointments from "@/hooks/useAppointments";
import { formatDate, todayISO } from "@/utils/formatDate";

export default function TodaysAppointments() {
  const { todays, loading } = useAppointments();
  if (loading) return <Loader />;

  return (
    <Card title={`Appointments for ${formatDate(todayISO())}`}>
      <p className="mb-4 text-sm text-gray-500">
        Mark a visit as consulted once it's done. If the patient doesn't show up, mark a no-show and the appointment is cancelled.
      </p>
      <AppointmentTable appointments={todays} />
    </Card>
  );
}
