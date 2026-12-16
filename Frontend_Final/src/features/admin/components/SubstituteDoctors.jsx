import Table from "@/components/common/Table";
import Avatar from "@/components/common/Avatar";
import StatusBadge from "@/components/common/StatusBadge";
import Pill from "@/components/common/Pill";

// Doctors on leave today and the present doctors who can cover for them
export default function SubstituteDoctors({ rows }) {
  const columns = [
    {
      key: "doctor",
      header: "Doctor on leave",
      render: (r) => (
        <div className="flex items-center gap-3">
          <Avatar name={r.doctor.name} />
          <div>
            <p className="font-medium">{r.doctor.name}</p>
            <p className="text-xs text-gray-400">{r.doctor.speciality}</p>
          </div>
        </div>
      ),
    },
    { key: "status", header: "Status", render: () => <StatusBadge status="On Leave" /> },
    {
      key: "substitutes",
      header: "Substitute duty doctors available",
      render: (r) =>
        r.substitutes.length === 0 ? (
          <span className="text-sm text-gray-400">No substitute available today</span>
        ) : (
          <div className="flex flex-wrap gap-2">
            {r.substitutes.map((s) => (
              <Pill key={s.id} className="bg-green-100 text-green-700">{s.name}</Pill>
            ))}
          </div>
        ),
    },
  ];

  return <Table columns={columns} rows={rows} empty="Everyone is present today. No doctors on leave." />;
}
