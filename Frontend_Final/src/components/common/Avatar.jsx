const palette = [
  "bg-primary-soft text-primary",
  "bg-pink-100 text-pink-700",
  "bg-amber-100 text-amber-700",
  "bg-green-100 text-green-700",
  "bg-purple-100 text-purple-700",
];

export default function Avatar({ name = "?", size = "md", dark = false }) {
  const initials = name
    .replace("Dr.", "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const color = dark
    ? "bg-white/10 text-white"
    : palette[name.length % palette.length];
  const dim = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-lg" }[size];
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-xl font-semibold ${dim} ${color}`}>
      {initials}
    </span>
  );
}
