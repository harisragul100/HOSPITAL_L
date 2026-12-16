import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Card from "@/components/common/Card";
import Input from "@/components/common/Input";
import Loader from "@/components/common/Loader";
import PrescriptionForm from "../components/PrescriptionForm";
import useAppointments from "@/hooks/useAppointments";
import useAuth from "@/hooks/useAuth";
import prescriptionService from "@/services/prescriptionService";
import { formatDate } from "@/utils/formatDate";

export default function WritePrescription() {
  const { user } = useAuth();
  const { mine, loading } = useAppointments();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [done, setDone] = useState([]);
  const [selected, setSelected] = useState(params.get("appointment") || "");

  useEffect(() => {
    prescriptionService.forDoctor(user.doctorId).then((rx) => setDone(rx.map((r) => r.appointmentId)));
  }, [user.doctorId]);

  if (loading) return <Loader />;

  // Only consulted visits that don't have a prescription yet
  const eligible = mine.filter((a) => a.status === "Consulted" && !done.includes(a.id));
  const appointment = eligible.find((a) => a.id === selected);

  const save = async (data) => {
    await prescriptionService.add({ appointment, ...data });
    navigate("/doctor/history");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Card title="Patient">
        {eligible.length === 0 ? (
          <p className="text-sm text-gray-500">
            No consulted patients are waiting for a prescription. Mark a visit as consulted first.
          </p>
        ) : (
          <Input as="select" value={selected} onChange={(e) => setSelected(e.target.value)}>
            <option value="">Select a consulted patient</option>
            {eligible.map((a) => (
              <option key={a.id} value={a.id}>
                {a.patientName} - {formatDate(a.date)}, {a.time}
              </option>
            ))}
          </Input>
        )}
      </Card>

      {appointment && (
        <Card title={`Prescription for ${appointment.patientName}`}>
          <PrescriptionForm onSubmit={save} />
        </Card>
      )}
    </div>
  );
}
