import Avatar from "@/components/common/Avatar";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import StatusBadge from "@/components/common/StatusBadge";
import { isDoctorAvailable } from "@/services/doctorService";
import { formatCurrency } from "@/utils/formatDate";

const reasonText = {
  ON_LEAVE: "On leave today",
  NO_HOURS_TODAY: "No consultation hours today",
};

export default function DoctorCard({ doctor, onBook }) {
  const available = isDoctorAvailable(doctor);

  return (
    <Card>
      <div className="flex items-center gap-4">
        <Avatar name={doctor.name} size="lg" />
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{doctor.name}</h3>
          <p className="text-sm text-gray-500">{doctor.speciality}</p>
          <p className="text-xs text-gray-400">{doctor.experience} yrs experience - {formatCurrency(doctor.fee)}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <StatusBadge status={available ? "Available" : "Unavailable"} />
      </div>
      {available ? (
        <Button className="mt-4 w-full" onClick={() => onBook(doctor)}>Book appointment</Button>
      ) : (
        <>
          <Button className="mt-4 w-full" variant="ghost" disabled>Doctor not available today</Button>
          <p className="mt-1 text-center text-xs text-gray-400">
            {reasonText[doctor.unavailableReason] || "Not available today"}
          </p>
        </>
      )}
    </Card>
  );
}
