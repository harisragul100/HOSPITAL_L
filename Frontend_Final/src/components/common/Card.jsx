export default function Card({ title, action, children, className = "" }) {
  return (
    <div className={`rounded-card bg-white p-5 shadow-card ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h3 className="text-sm font-medium text-gray-500">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
