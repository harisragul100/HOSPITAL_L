import { useEffect, useState } from "react";
import { CalendarClock, Pill, Stethoscope, UserCheck, UserMinus, UserPlus, Wallet } from "lucide-react";
import StatCard from "../components/StatCard";
import AttendanceTable from "../components/AttendanceTable";
import SubstituteDoctors from "../components/SubstituteDoctors";
import Card from "@/components/common/Card";
import Loader from "@/components/common/Loader";
import ErrorBanner from "@/components/common/ErrorBanner";
import useDoctors from "@/hooks/useDoctors";
import useAppointments from "@/hooks/useAppointments";
import useAuth from "@/hooks/useAuth";
import financeService from "@/services/financeService";
import pharmacyService from "@/services/pharmacyService";
import { LOW_STOCK_LIMIT } from "@/utils/constants";
import { doctorCoverage } from "@/utils/doctorCoverage";
import { formatCurrency } from "@/utils/formatDate";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { doctors, loading, error, reload } = useDoctors();
  const { todays } = useAppointments();
  const [pending, setPending] = useState(0);
  const [lowStock, setLowStock] = useState(0);

  const showFinance = ["all", "finance"].includes(user.staffType);
  const showPharmacy = ["all", "pharmacy"].includes(user.staffType);

  // Finance staff cannot read pharmacy data and vice versa, so only ask for what is allowed
  useEffect(() => {
    if (showFinance)
      financeService
        .getInvoices()
        .then((rows) => setPending(rows.filter((i) => i.status === "Pending").reduce((s, i) => s + i.amount, 0)))
        .catch(() => {});
    if (showPharmacy)
      pharmacyService
        .getMedicines()
        .then((rows) => setLowStock(rows.filter((m) => m.stock < LOW_STOCK_LIMIT).length))
        .catch(() => {});
  }, [showFinance, showPharmacy]);

  if (loading) return <Loader />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;

  const cover = doctorCoverage(doctors);

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total doctors" value={cover.total} icon={Stethoscope} />
        <StatCard label="Doctors present" value={cover.present.length} icon={UserCheck} tone="bg-green-100 text-green-700" />
        <StatCard label="Doctors on leave" value={cover.onLeave.length} icon={UserMinus} tone="bg-amber-100 text-amber-700" />
        <StatCard label="Substitute doctors available" value={cover.substituteCount} icon={UserPlus} tone="bg-blue-100 text-blue-700" hint="Present doctors who can cover for those on leave" />
        <StatCard label="Appointments today" value={todays.length} icon={CalendarClock} />
        {showFinance && <StatCard label="Pending payments" value={formatCurrency(pending)} icon={Wallet} tone="bg-pink-100 text-pink-700" />}
        {showPharmacy && <StatCard label="Low stock medicines" value={lowStock} icon={Pill} tone="bg-red-100 text-red-600" />}
      </div>
      <Card title="Doctors on leave and their substitutes">
        <SubstituteDoctors rows={cover.leaveRows} />
      </Card>
      <Card title="Doctors in the hospital today">
        <AttendanceTable doctors={doctors} />
      </Card>
    </div>
  );
}
