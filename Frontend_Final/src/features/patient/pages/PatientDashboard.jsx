import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, CalendarClock, Pill } from "lucide-react";
import StatCard from "@/components/common/StatCard";
import Card from "@/components/common/Card";
import Button from "@/components/common/Button";
import Loader from "@/components/common/Loader";
import AppointmentCard from "../components/AppointmentCard";
import PrescriptionCard from "../components/PrescriptionCard";
import PrescriptionModal from "../components/PrescriptionModal";
import useAppointments from "@/hooks/useAppointments";
import useAuth from "@/hooks/useAuth";
import prescriptionService from "@/services/prescriptionService";

export default function PatientDashboard() {
  const { user } = useAuth();
  const { mine, loading } = useAppointments();
  const [rxs, setRxs] = useState([]);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    prescriptionService.forPatient(user.id).then(setRxs);
  }, [user.id]);

  if (loading) return <Loader />;

  const upcoming = mine.filter((a) => a.status === "Booked").sort((a, b) => a.date.localeCompare(b.date));
  const consulted = mine.filter((a) => a.status === "Consulted").length;
  const latest = rxs[rxs.length - 1];

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard label="Upcoming appointments" value={upcoming.length} icon={CalendarClock} />
        <StatCard label="Completed visits" value={consulted} icon={CalendarCheck} tone="bg-green-100 text-green-700" />
        <StatCard label="Prescriptions" value={rxs.length} icon={Pill} tone="bg-pink-100 text-pink-700" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="font-semibold">Next appointment</h2>
          {upcoming[0] ? (
            <AppointmentCard appointment={upcoming[0]} />
          ) : (
            <Card>
              <p className="text-gray-500">You have nothing booked.</p>
              <Link to="/patient/book"><Button className="mt-3">Book appointment</Button></Link>
            </Card>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="font-semibold">Latest prescription</h2>
          {latest ? (
            <PrescriptionCard prescription={latest} onView={setOpen} />
          ) : (
            <Card><p className="text-gray-500">No prescriptions yet.</p></Card>
          )}
        </section>
      </div>
      <PrescriptionModal prescription={open} onClose={() => setOpen(null)} />
    </div>
  );
}
