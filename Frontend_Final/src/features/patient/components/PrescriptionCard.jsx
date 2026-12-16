import { FileText } from "lucide-react";
import Card from "@/components/common/Card";
import Button from "@/components/common/Button";
import { formatDate } from "@/utils/formatDate";

export default function PrescriptionCard({ prescription: rx, onView }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-gray-400">{formatDate(rx.date)}</p>
          <h3 className="mt-1 text-lg font-semibold">{rx.diagnosis}</h3>
          <p className="text-sm text-gray-500">{rx.doctorName}</p>
        </div>
        <span className="rounded-xl bg-primary-soft p-2.5 text-primary"><FileText size={20} /></span>
      </div>
      <p className="mt-3 text-sm text-gray-600">
        {rx.medicines.length} medicine{rx.medicines.length > 1 ? "s" : ""}: {rx.medicines.map((m) => m.name).join(", ")}
      </p>
      <Button className="mt-4" variant="outline" size="sm" onClick={() => onView(rx)}>View prescription</Button>
    </Card>
  );
}
