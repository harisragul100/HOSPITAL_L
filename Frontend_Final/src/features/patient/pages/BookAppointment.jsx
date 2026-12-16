import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import HeroSection from "../components/HeroSection";
import StepsBand from "../components/StepsBand";
import DoctorList from "../components/DoctorList";
import AppointmentForm from "../components/AppointmentForm";
import Modal from "@/components/common/Modal";
import Loader from "@/components/common/Loader";
import ErrorBanner from "@/components/common/ErrorBanner";
import useDoctors from "@/hooks/useDoctors";
import { isDoctorAvailable } from "@/services/doctorService";

export default function BookAppointment() {
  const { doctors, loading, error, reload } = useDoctors();
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState(null);
  const listRef = useRef(null);

  if (loading) return <Loader />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;

  const availableCount = doctors.filter(isDoctorAvailable).length;

  return (
    <div className="space-y-6">
      <HeroSection
        availableCount={availableCount}
        onBook={() => listRef.current?.scrollIntoView({ behavior: "smooth" })}
      />
      <StepsBand />

      <section ref={listRef} className="scroll-mt-6 space-y-4">
        <h2 className="text-xl font-semibold">Our doctors</h2>
        {notice && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={20} />
            <span>
              Appointment confirmed with {notice.doctorName} at {notice.time} today.
            </span>
            <Link to="/patient/appointments" className="font-medium underline">View my appointments</Link>
          </div>
        )}
        <DoctorList doctors={doctors} onBook={setSelected} />
      </section>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Book appointment">
        {selected && (
          <AppointmentForm
            doctor={selected}
            onClose={() => setSelected(null)}
            onBooked={(appt) => {
              setNotice(appt);
              setSelected(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
}
