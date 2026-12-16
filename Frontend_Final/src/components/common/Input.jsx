// Works as <input>, <select> or <textarea> via the `as` prop
export default function Input({ label, error, as = "input", className = "", children, ...props }) {
  const Tag = as;
  return (
    <label className="block">
      {label && <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>}
      <Tag
        className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
          error ? "border-red-400" : "border-gray-200"
        } ${className}`}
        {...props}
      >
        {children}
      </Tag>
      {error && <span className="mt-1 block text-xs text-red-500">{error}</span>}
    </label>
  );
}
