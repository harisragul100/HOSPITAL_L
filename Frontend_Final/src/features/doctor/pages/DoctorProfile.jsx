import Card from "@/components/common/Card";
import Avatar from "@/components/common/Avatar";
import Loader from "@/components/common/Loader";
import ErrorBanner from "@/components/common/ErrorBanner";
import WorkingHours from "../components/WorkingHours";
import StatusBadge from "@/components/common/StatusBadge";
import useDoctors from "@/hooks/useDoctors";
import useAuth from "@/hooks/useAuth";
import { formatCurrency } from "@/utils/formatDate";

export default function DoctorProfile() {
  const { user } = useAuth();
  const { doctors, loading, error, reload } = useDoctors();
  if (loading) return <Loader />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;
  const doc = doctors.find((d) => d.id === user.doctorId);
  if (!doc) return null;

  const rows = [
    ["Speciality", doc.speciality],
    ["Experience", `${doc.experience} years`],
    ["Consultation fee", formatCurrency(doc.fee)],
    ["Email", user.email],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Card>
        <div className="flex items-center gap-4">
          <Avatar name={doc.name} size="lg" />
          <div>
            <h2 className="text-xl font-semibold">{doc.name}</h2>
            <div className="mt-1"><StatusBadge status={doc.status} /></div>
          </div>
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-gray-400">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <WorkingHours />
    </div>
  );
}
