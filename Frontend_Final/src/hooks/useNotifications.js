import { useCallback, useEffect, useMemo, useState } from "react";
import useAuth from "./useAuth";
import useAppointments from "./useAppointments";
import prescriptionService from "@/services/prescriptionService";
import financeService from "@/services/financeService";
import pharmacyService from "@/services/pharmacyService";
import doctorService from "@/services/doctorService";
import { formatDate, todayISO } from "@/utils/formatDate";
import { LOW_STOCK_LIMIT } from "@/utils/constants";

const REFRESH_MS = 60000;
const DAY = 24 * 60 * 60 * 1000;

const readIds = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

/**
 * Notifications are worked out from the real data (appointments, prescriptions,
 * invoices, stock, doctor attendance) - nothing extra is stored on the server.
 * Which ones were read is remembered in this browser, per user.
 */
export default function useNotifications() {
  const { user } = useAuth();
  const { mine, todays } = useAppointments();
  const [extra, setExtra] = useState({ prescriptions: [], invoices: [], medicines: [], doctors: [] });
  const storeKey = `his_read_${user.role}_${user.id}`;
  const [readIds_, setReadIds] = useState(() => readIds(storeKey));

  // Data that is not part of the appointment list
  const loadExtra = useCallback(async () => {
    const safe = (p) => p.catch(() => []);
    if (user.role === "patient") {
      const prescriptions = await safe(prescriptionService.forPatient());
      setExtra((e) => ({ ...e, prescriptions }));
    } else if (user.role === "admin") {
      const canFinance = ["all", "finance"].includes(user.staffType);
      const canPharmacy = ["all", "pharmacy"].includes(user.staffType);
      const [doctors, invoices, medicines] = await Promise.all([
        safe(doctorService.getAll()),
        canFinance ? safe(financeService.getInvoices()) : [],
        canPharmacy ? safe(pharmacyService.getMedicines()) : [],
      ]);
      setExtra((e) => ({ ...e, doctors, invoices, medicines }));
    }
  }, [user.role, user.staffType]);

  useEffect(() => {
    loadExtra();
    const t = setInterval(loadExtra, REFRESH_MS);
    return () => clearInterval(t);
  }, [loadExtra]);

  const items = useMemo(() => {
    const list = [];
    const today = todayISO();
    const recent = (iso) => iso && Date.now() - new Date(iso).getTime() < 7 * DAY;
    const upcomingOrRecent = (a) => a.date >= today || recent(`${a.date}T00:00:00`);

    if (user.role === "patient") {
      mine.filter(upcomingOrRecent).forEach((a) => {
        if (a.status === "Booked")
          list.push({ id: `appt-${a.id}-Booked`, to: "/patient/appointments", at: a.createdAt, tone: "info",
            title: "Appointment confirmed", text: `${a.doctorName} on ${formatDate(a.date)} at ${a.time}.` });
        if (a.status === "Consulted")
          list.push({ id: `appt-${a.id}-Consulted`, to: "/patient/prescriptions", at: `${a.date}T${a.startTime}:00`, tone: "ok",
            title: "Visit completed", text: `Your visit with ${a.doctorName} on ${formatDate(a.date)} is done.` });
        if (a.status === "Cancelled")
          list.push({ id: `appt-${a.id}-Cancelled`, to: "/patient/appointments", at: `${a.date}T${a.startTime}:00`, tone: "warn",
            title: "Appointment cancelled", text: `${a.doctorName}, ${formatDate(a.date)} at ${a.time}${a.cancelReason ? ` - ${a.cancelReason}` : ""}.` });
      });
      extra.prescriptions.filter((rx) => recent(rx.createdAt)).forEach((rx) =>
        list.push({ id: `rx-${rx.id}`, to: "/patient/prescriptions", at: rx.createdAt, tone: "ok",
          title: "New prescription", text: `${rx.doctorName} wrote a prescription for ${rx.diagnosis}.` })
      );
    }

    if (user.role === "doctor") {
      const waiting = todays.filter((a) => a.status === "Booked").length;
      if (waiting > 0)
        list.push({ id: `waiting-${today}-${waiting}`, to: "/doctor/appointments", at: null, tone: "info",
          title: "Patients waiting", text: `${waiting} patient${waiting > 1 ? "s" : ""} still to be seen today.` });
      mine.filter((a) => a.status === "Booked" && recent(a.createdAt) && Date.now() - new Date(a.createdAt).getTime() < DAY)
        .forEach((a) =>
          list.push({ id: `new-${a.id}`, to: "/doctor/appointments", at: a.createdAt, tone: "info",
            title: "New appointment", text: `${a.patientName} booked ${formatDate(a.date)} at ${a.time}.` })
        );
      mine.filter((a) => a.status === "Cancelled" && a.date >= today).forEach((a) =>
        list.push({ id: `cancel-${a.id}`, to: "/doctor/appointments", at: `${a.date}T${a.startTime}:00`, tone: "warn",
          title: "Appointment cancelled", text: `${a.patientName}, ${formatDate(a.date)} at ${a.time}.` })
      );
    }

    if (user.role === "admin") {
      extra.doctors.filter((d) => d.status === "On Leave").forEach((d) =>
        list.push({ id: `leave-${d.id}-${today}`, to: "/admin/attendance", at: null, tone: "warn",
          title: "Doctor on leave", text: `${d.name} is on leave today.` })
      );
      const pending = extra.invoices.filter((i) => i.status === "Pending");
      if (pending.length)
        list.push({ id: `pending-${pending.length}-${pending.reduce((s, i) => s + i.amount, 0)}`, to: "/admin/finance", at: null, tone: "info",
          title: "Payments pending", text: `${pending.length} invoice${pending.length > 1 ? "s" : ""} waiting to be paid.` });
      extra.medicines.filter((m) => m.stock < LOW_STOCK_LIMIT).forEach((m) =>
        list.push({ id: `low-${m.id}-${m.stock}`, to: "/admin/pharmacy", at: null, tone: "warn",
          title: "Low stock", text: `${m.name}: only ${m.stock} left.` })
      );
    }

    // Newest first; items without a time keep their order at the top
    return list.sort((a, b) => (b.at ? new Date(b.at).getTime() : Infinity) - (a.at ? new Date(a.at).getTime() : Infinity));
  }, [user.role, mine, todays, extra]);

  const notifications = items.map((n) => ({ ...n, read: readIds_.includes(n.id) }));
  const unread = notifications.filter((n) => !n.read).length;

  const persist = (ids) => {
    setReadIds(ids);
    localStorage.setItem(storeKey, JSON.stringify(ids.slice(-300)));
  };
  const markRead = (id) => !readIds_.includes(id) && persist([...readIds_, id]);
  const markAllRead = () => persist([...new Set([...readIds_, ...items.map((n) => n.id)])]);

  return { notifications, unread, markRead, markAllRead };
}
