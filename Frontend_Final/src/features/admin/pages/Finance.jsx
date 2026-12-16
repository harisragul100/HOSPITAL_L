import { useEffect, useState } from "react";
import { CheckCircle2, Hourglass, IndianRupee } from "lucide-react";
import StatCard from "../components/StatCard";
import BillingTable from "../components/BillingTable";
import InvoiceModal from "../components/InvoiceModal";
import Card from "@/components/common/Card";
import Input from "@/components/common/Input";
import Loader from "@/components/common/Loader";
import ErrorBanner from "@/components/common/ErrorBanner";
import financeService from "@/services/financeService";
import { formatCurrency } from "@/utils/formatDate";

export default function Finance() {
  const [invoices, setInvoices] = useState(null);
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    financeService
      .getInvoices()
      .then((rows) => { setInvoices(rows); setError(""); })
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  if (error && !invoices) return <ErrorBanner message={error} onRetry={load} />;
  if (!invoices) return <Loader />;

  const sum = (s) => invoices.filter((i) => i.status === s).reduce((t, i) => t + i.amount, 0);
  const shown = invoices.filter((i) => filter === "All" || i.status === filter);

  const pay = async (inv) => {
    await financeService.markPaid(inv.id);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard label="Total billed" value={formatCurrency(sum("Paid") + sum("Pending"))} icon={IndianRupee} />
        <StatCard label="Collected" value={formatCurrency(sum("Paid"))} icon={CheckCircle2} tone="bg-green-100 text-green-700" />
        <StatCard label="Pending" value={formatCurrency(sum("Pending"))} icon={Hourglass} tone="bg-amber-100 text-amber-700" />
      </div>
      <Card
        title="Billing"
        action={
          <Input as="select" value={filter} onChange={(e) => setFilter(e.target.value)} className="!py-1.5">
            {["All", "Paid", "Pending"].map((s) => <option key={s}>{s}</option>)}
          </Input>
        }
      >
        <BillingTable invoices={shown} onView={setView} onPay={pay} />
      </Card>
      <InvoiceModal invoice={view} onClose={() => setView(null)} />
    </div>
  );
}
