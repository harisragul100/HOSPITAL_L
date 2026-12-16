import AppointmentCard from "../components/AppointmentCard";
import Loader from "@/components/common/Loader";
import useAppointments from "@/hooks/useAppointments";

export default function MyAppointments() {
  const { mine, loading, updateStatus } = useAppointments();
  if (loading) return <Loader />;

  const sorted = [...mine].sort((a, b) => b.date.localeCompare(a.date));
  const upcoming = sorted.filter((a) => a.status === "Booked");
  const past = sorted.filter((a) => a.status !== "Booked");

  const cancel = (a) => {
    if (window.confirm(`Cancel your appointment with ${a.doctorName} at ${a.time}?`))
      updateStatus(a.id, "Cancelled");
  };

  const grid = (list, onCancel) => (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {list.map((a) => <AppointmentCard key={a.id} appointment={a} onCancel={onCancel} />)}
    </div>
  );

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Upcoming</h2>
        {upcoming.length ? grid(upcoming, cancel) : <p className="text-gray-400">No upcoming appointments.</p>}
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Past</h2>
        {past.length ? grid(past) : <p className="text-gray-400">No past appointments yet.</p>}
      </section>
    </div>
  );
}
