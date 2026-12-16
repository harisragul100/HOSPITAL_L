import { Check } from "lucide-react";
import Button from "@/components/common/Button";
import useAppointments from "@/hooks/useAppointments";
import { APPOINTMENT_STATUS } from "@/utils/constants";

// Sets the appointment to "Consulted"
export default function MarkConsultedButton({ appointment }) {
  const { updateStatus } = useAppointments();
  return (
    <Button
      size="sm"
      variant="success"
      disabled={appointment.status !== APPOINTMENT_STATUS.BOOKED}
      onClick={() => updateStatus(appointment.id, APPOINTMENT_STATUS.CONSULTED)}
    >
      <Check size={14} /> Consulted
    </Button>
  );
}
