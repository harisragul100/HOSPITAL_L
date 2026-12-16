import Table from "@/components/common/Table";
import Avatar from "@/components/common/Avatar";
import StatusBadge from "@/components/common/StatusBadge";
import LeaveManager from "./LeaveManager";
import { isDoctorAvailable } from "@/services/doctorService";

export default function AttendanceTable({ doctors, editable = false, onChange }) {
  const columns = [
    {
      key: "name",
      header: "Doctor",
      render: (d) => (
        <div className="flex items-center gap-3">
          <Avatar name={d.name} />
          <div>
            <p className="font-medium">{d.name}</p>
            <p className="text-xs text-gray-400">{d.speciality}</p>
          </div>
        </div>
      ),
    },
    { key: "status", header: "Attendance", render: (d) => <StatusBadge status={d.status} /> },
    {
      key: "available",
      header: "Booking today",
      render: (d) => <StatusBadge status={isDoctorAvailable(d) ? "Available" : "Unavailable"} />,
    },
  ];

  if (editable)
    columns.push({
      key: "actions",
      header: "Actions",
      render: (d) => <LeaveManager doctor={d} onChange={onChange} />,
    });

  return <Table columns={columns} rows={doctors} empty="No doctors added yet." />;
}
