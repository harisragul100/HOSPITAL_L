import { useCallback, useEffect, useState } from "react";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Avatar from "@/components/common/Avatar";
import useAppointments from "@/hooks/useAppointments";
import appointmentService from "@/services/appointmentService";
import { formatDate, todayISO } from "@/utils/formatDate";

export default function AppointmentForm({ doctor, onBooked, onClose }) {
  const { book } = useAppointments();
  const [slots, setSlots] = useState(null); // null = loading
  const [slotNote, setSlotNote] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const today = todayISO();

  // Time slots come from the doctor's real working hours and existing bookings
  const loadSlots = useCallback(async () => {
    try {
      const res = await appointmentService.slots(doctor.id, today);
      setSlots(res.slots);
      setSlotNote(res.message || "");
    } catch (err) {
      setSlots([]);
      setError(err.message);
    }
  }, [doctor.id, today]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const submit = async (e) => {
    e.preventDefault();
    if (!time) return setError("Pick a time slot.");
    setSaving(true);
    try {
      const appt = await book({ doctorId: doctor.id, time, reason });
      onBooked(appt);
    } catch (err) {
      setError(err.message);
      setSaving(false);
      if (err.code === "SLOT_TAKEN") {
        setTime("");
        loadSlots(); // show the slot as taken
      }
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5 p-6">
      <div className="flex items-center gap-3 rounded-2xl bg-primary-soft p-4">
        <Avatar name={doctor.name} />
        <div>
          <p className="font-semibold">{doctor.name}</p>
          <p className="text-sm text-gray-600">{doctor.speciality} - {formatDate(today)}</p>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">Choose a time</p>
        {slots === null && <p className="text-sm text-gray-400">Loading available times...</p>}
        {slots !== null && slots.length === 0 && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{slotNote || "No times available."}</p>
        )}
        {slots !== null && slots.length > 0 && (
          <>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map(({ time: t, available }) => (
                <button
                  key={t}
                  type="button"
                  disabled={!available}
                  onClick={() => { setTime(t); setError(""); }}
                  className={`rounded-lg border px-2 py-2 text-sm transition ${
                    time === t
                      ? "border-primary bg-primary text-white"
                      : !available
                      ? "cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300 line-through"
                      : "border-gray-200 hover:border-primary"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            {slotNote && <p className="mt-2 text-xs text-amber-700">{slotNote}</p>}
          </>
        )}
      </div>

      <Input label="Reason for visit" as="textarea" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe your symptoms" />

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={saving || !time}>{saving ? "Booking..." : "Confirm appointment"}</Button>
      </div>
    </form>
  );
}
