import Pill from "./Pill";

const styles = {
  Booked: "bg-primary-soft text-primary",
  Consulted: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-600",
  Present: "bg-green-100 text-green-700",
  "On Leave": "bg-amber-100 text-amber-700",
  Paid: "bg-green-100 text-green-700",
  Pending: "bg-amber-100 text-amber-700",
  Available: "bg-green-100 text-green-700",
  Unavailable: "bg-gray-100 text-gray-500",
  "Low stock": "bg-red-100 text-red-600",
  "In stock": "bg-green-100 text-green-700",
};

export default function StatusBadge({ status }) {
  return <Pill className={styles[status] || "bg-gray-100 text-gray-600"}>{status}</Pill>;
}
