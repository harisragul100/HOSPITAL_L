import AttendanceTable from "../components/AttendanceTable";
import Card from "@/components/common/Card";
import Loader from "@/components/common/Loader";
import ErrorBanner from "@/components/common/ErrorBanner";
import Pill from "@/components/common/Pill";
import SubstituteDoctors from "../components/SubstituteDoctors";
import useDoctors from "@/hooks/useDoctors";
import { doctorCoverage } from "@/utils/doctorCoverage";

export default function DoctorAttendance() {
  const { doctors, loading, error, reload } = useDoctors();
  if (loading) return <Loader />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;

  const cover = doctorCoverage(doctors);

  return (
    <div className="space-y-5">
      <Card
        title="Doctor attendance"
        action={
          <div className="flex flex-wrap gap-2">
            <Pill className="bg-gray-100 text-gray-600">{cover.total} total</Pill>
            <Pill className="bg-green-100 text-green-700">{cover.present.length} present</Pill>
            <Pill className="bg-amber-100 text-amber-700">{cover.onLeave.length} on leave</Pill>
            <Pill className="bg-blue-100 text-blue-700">{cover.substituteCount} substitutes available</Pill>
          </div>
        }
      >
        <AttendanceTable doctors={doctors} editable onChange={reload} />
      </Card>
      <Card title="Doctors on leave and their substitutes">
        <SubstituteDoctors rows={cover.leaveRows} />
      </Card>
    </div>
  );
}
