import { Link } from "react-router-dom";
import { FilePlus2 } from "lucide-react";
import Table from "@/components/common/Table";
import Avatar from "@/components/common/Avatar";
import StatusBadge from "@/components/common/StatusBadge";
import Button from "@/components/common/Button";
import MarkConsultedButton from "./MarkConsultedButton";
import MarkNoShowButton from "./MarkNoShowButton";

export default function AppointmentTable({ appointments, showActions = true }) {
  const columns = [
    {
      key: "patientName",
      header: "Patient",
      render: (a) => (
        <div className="flex items-center gap-3">
          <Avatar name={a.patientName} />
          <div>
            <p className="font-medium">{a.patientName}</p>
            <p className="text-xs text-gray-400">{a.reason}</p>
          </div>
        </div>
      ),
    },
    { key: "time", header: "Time" },
    { key: "status", header: "Status", render: (a) => <StatusBadge status={a.status} /> },
  ];

  if (showActions)
    columns.push({
      key: "actions",
      header: "Actions",
      render: (a) => (
        <div className="flex flex-wrap gap-2">
          <MarkConsultedButton appointment={a} />
          <MarkNoShowButton appointment={a} />
          {a.status === "Consulted" && (
            <Link to={`/doctor/prescribe?appointment=${a.id}`}>
              <Button size="sm" variant="outline"><FilePlus2 size={14} /> Prescribe</Button>
            </Link>
          )}
        </div>
      ),
    });

  return <Table columns={columns} rows={appointments} empty="No appointments for today." />;
}
