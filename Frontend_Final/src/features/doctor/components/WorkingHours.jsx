import { useEffect, useState } from "react";
import Card from "@/components/common/Card";
import Button from "@/components/common/Button";
import Loader from "@/components/common/Loader";
import doctorService from "@/services/doctorService";
import { WEEK_DAYS } from "@/utils/constants";

const SLOTS = [10, 15, 20, 30, 45, 60];
const label = (d) => d.charAt(0) + d.slice(1).toLowerCase();

// Weekly consultation hours. Patients can only book inside these hours.
export default function WorkingHours() {
  const [rows, setRows] = useState(null);
  const [saved, setSaved] = useState([]); // days that exist on the server
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const list = await doctorService.getSchedule();
    setSaved(list.map((s) => s.day));
    setRows(
      WEEK_DAYS.map((day) => {
        const s = list.find((x) => x.day === day);
        return { day, on: !!s, from: s?.from || "09:00", to: s?.to || "13:00", slot: s?.slot || 30 };
      })
    );
  };

  useEffect(() => {
    load().catch((e) => setMsg({ type: "error", text: e.message }));
  }, []);

  if (!rows) return <Loader />;

  const set = (day, key, value) => setRows(rows.map((r) => (r.day === day ? { ...r, [key]: value } : r)));

  const save = async () => {
    const bad = rows.find((r) => r.on && r.to <= r.from);
    if (bad) return setMsg({ type: "error", text: `${label(bad.day)}: end time must be after start time.` });
    setSaving(true);
    try {
      for (const r of rows) {
        if (r.on) await doctorService.saveSchedule(r);
        else if (saved.includes(r.day)) await doctorService.deleteSchedule(r.day);
      }
      await load();
      setMsg({ type: "ok", text: "Working hours saved." });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Consultation hours">
      <p className="mb-4 text-sm text-gray-500">
        Patients can book appointments only inside these hours. Existing bookings are not changed.
      </p>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.day} className="grid items-center gap-3 rounded-xl border border-gray-100 p-3 sm:grid-cols-[110px_1fr_1fr_110px]">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={r.on} onChange={(e) => set(r.day, "on", e.target.checked)} />
              {label(r.day)}
            </label>
            <input type="time" disabled={!r.on} value={r.from} onChange={(e) => set(r.day, "from", e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-300" />
            <input type="time" disabled={!r.on} value={r.to} onChange={(e) => set(r.day, "to", e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-300" />
            <select disabled={!r.on} value={r.slot} onChange={(e) => set(r.day, "slot", e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-300">
              {SLOTS.map((m) => <option key={m} value={m}>{m} min</option>)}
            </select>
          </div>
        ))}
      </div>
      {msg.text && (
        <p className={`mt-4 rounded-lg px-3 py-2 text-sm ${msg.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>{msg.text}</p>
      )}
      <Button className="mt-4" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save working hours"}</Button>
    </Card>
  );
}
