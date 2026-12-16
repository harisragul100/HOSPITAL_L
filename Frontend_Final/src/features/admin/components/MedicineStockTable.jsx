import { Minus, Plus } from "lucide-react";
import Table from "@/components/common/Table";
import StatusBadge from "@/components/common/StatusBadge";
import Button from "@/components/common/Button";
import { LOW_STOCK_LIMIT } from "@/utils/constants";
import { formatCurrency, formatDate } from "@/utils/formatDate";

export default function MedicineStockTable({ medicines, onAdjust }) {
  const columns = [
    { key: "name", header: "Medicine", render: (m) => <span className="font-medium">{m.name}</span> },
    { key: "category", header: "Category" },
    { key: "price", header: "Price", render: (m) => formatCurrency(m.price) },
    { key: "expiry", header: "Expiry", render: (m) => formatDate(m.expiry) },
    { key: "stock", header: "Stock" },
    {
      key: "state",
      header: "Level",
      render: (m) => <StatusBadge status={m.stock < LOW_STOCK_LIMIT ? "Low stock" : "In stock"} />,
    },
    {
      key: "adjust",
      header: "Adjust",
      render: (m) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" aria-label="Remove 10" onClick={() => onAdjust(m, -10)}><Minus size={14} /></Button>
          <Button size="sm" variant="ghost" aria-label="Add 10" onClick={() => onAdjust(m, 10)}><Plus size={14} /></Button>
        </div>
      ),
    },
  ];
  return <Table columns={columns} rows={medicines} empty="No medicines in stock." />;
}
