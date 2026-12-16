import { CalendarDays, Clock } from "lucide-react";
import Card from "@/components/common/Card";
import Avatar from "@/components/common/Avatar";
import Button from "@/components/common/Button";
import StatusBadge from "@/components/common/StatusBadge";
import { formatDate } from "@/utils/formatDate";

export default function AppointmentCard({ appointment: a, onCancel }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={a.doctorName} />
          <div>
            <p className="font-semibold">{a.doctorName}</p>
            <p className="text-xs text-gray-400">{a.reason}</p>
          </div>
        </div>
        <StatusBadge status={a.status} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-600">
        <span className="flex items-center gap-1.5"><CalendarDays size={15} /> {formatDate(a.date)}</span>
        <span className="flex items-center gap-1.5"><Clock size={15} /> {a.time}</span>
      </div>
      {onCancel && a.status === "Booked" && (
        <Button className="mt-4" size="sm" variant="danger" onClick={() => onCancel(a)}>Cancel appointment</Button>
      )}
    </Card>
  );
}
