import { UserX } from "lucide-react";
import Button from "@/components/common/Button";
import useAppointments from "@/hooks/useAppointments";
import { APPOINTMENT_STATUS } from "@/utils/constants";

// Patient did not show up -> appointment becomes "Cancelled"
export default function MarkNoShowButton({ appointment }) {
  const { updateStatus } = useAppointments();
  return (
    <Button
      size="sm"
      variant="danger"
      disabled={appointment.status !== APPOINTMENT_STATUS.BOOKED}
      onClick={() => {
        if (window.confirm(`Mark ${appointment.patientName} as a no-show? The appointment will be cancelled.`))
          updateStatus(appointment.id, APPOINTMENT_STATUS.CANCELLED);
      }}
    >
      <UserX size={14} /> No-show
    </Button>
  );
}
