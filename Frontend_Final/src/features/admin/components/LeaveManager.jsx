import Button from "@/components/common/Button";
import doctorService from "@/services/doctorService";
import { DOCTOR_STATUS } from "@/utils/constants";

// Toggles a doctor between Present and On Leave
export default function LeaveManager({ doctor, onChange }) {
  const onLeave = doctor.status === DOCTOR_STATUS.ON_LEAVE;

  const toggle = async () => {
    await doctorService.updateStatus(doctor.id, onLeave ? DOCTOR_STATUS.PRESENT : DOCTOR_STATUS.ON_LEAVE);
    onChange();
  };

  return (
    <Button size="sm" variant={onLeave ? "success" : "danger"} onClick={toggle}>
      {onLeave ? "Mark present" : "Mark on leave"}
    </Button>
  );
}
