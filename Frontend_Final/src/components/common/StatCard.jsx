import Card from "./Card";

export default function StatCard({ label, value, hint, icon: Icon, tone = "text-primary bg-primary-soft" }) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <p className="text-sm text-gray-500">{label}</p>
        {Icon && (
          <span className={`rounded-xl p-2 ${tone}`}>
            <Icon size={18} />
          </span>
        )}
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </Card>
  );
}
