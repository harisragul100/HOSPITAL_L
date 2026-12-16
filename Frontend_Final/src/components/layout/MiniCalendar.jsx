import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isoOf, todayISO } from "@/utils/formatDate";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

/**
 * Month calendar.
 *  selected  - ISO date currently selected (e.g. "2026-12-14")
 *  onSelect  - called with the ISO date the user clicks
 *  markers   - ISO dates that have appointments (shown with a dot)
 */
export default function MiniCalendar({ selected, onSelect, markers = [] }) {
  const [cursor, setCursor] = useState(() => {
    const base = selected ? new Date(`${selected}T00:00:00`) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const today = todayISO();
  const marked = new Set(markers);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // Monday first
  const total = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];

  const goToday = () => {
    const d = new Date();
    setCursor(new Date(d.getFullYear(), d.getMonth(), 1));
    onSelect?.(today);
  };

  return (
    <div className="rounded-2xl bg-white p-4 text-gray-900">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-semibold">{cursor.toLocaleString("en-US", { month: "long", year: "numeric" })}</p>
        <div className="flex gap-1">
          <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))} className="rounded-lg bg-gray-100 p-1 hover:bg-gray-200">
            <ChevronLeft size={16} />
          </button>
          <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))} className="rounded-lg bg-gray-100 p-1 hover:bg-gray-200">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center text-[10px] text-gray-400">
        {DAYS.map((d) => <span key={d}>{d}</span>)}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-sm">
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const iso = isoOf(year, month, d);
          const isSelected = iso === selected;
          const isToday = iso === today;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelect?.(iso)}
              aria-label={`Select ${iso}`}
              aria-pressed={isSelected}
              className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-lg transition ${
                isSelected
                  ? "bg-sidebar font-semibold text-white"
                  : isToday
                  ? "bg-primary-light font-semibold text-sidebar"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {d}
              {marked.has(iso) && (
                <span className={`absolute bottom-0.5 h-1 w-1 rounded-full ${isSelected ? "bg-white" : "bg-accent-green"}`} />
              )}
            </button>
          );
        })}
      </div>

      <button type="button" onClick={goToday} className="mt-3 w-full rounded-lg bg-gray-100 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-200">
        Today
      </button>
    </div>
  );
}
