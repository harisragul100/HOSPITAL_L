export const todayISO = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

export const formatDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

// "02:30 PM" -> minutes since midnight (for sorting)
export const timeToMinutes = (t = "") => {
  const [time, mod] = t.split(" ");
  let [h, m] = time.split(":").map(Number);
  if (mod === "PM" && h !== 12) h += 12;
  if (mod === "AM" && h === 12) h = 0;
  return h * 60 + m;
};

export const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const pad = (n) => String(n).padStart(2, "0");

// "14:30:00" or "14:30" -> "02:30 PM"
export const to12h = (t = "") => {
  const [h, m] = String(t).split(":").map(Number);
  const mod = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${pad(hh)}:${pad(m || 0)} ${mod}`;
};

// "02:30 PM" -> "14:30"
export const to24h = (t = "") => {
  const [time, mod] = t.split(" ");
  let [h, m] = time.split(":").map(Number);
  if (mod === "PM" && h !== 12) h += 12;
  if (mod === "AM" && h === 12) h = 0;
  return `${pad(h)}:${pad(m)}`;
};

// ISO instant or date -> "5 min ago", "3 h ago", "2 days ago"
export const timeAgo = (iso) => {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
};

export const isoOf = (year, monthIndex, day) => `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
