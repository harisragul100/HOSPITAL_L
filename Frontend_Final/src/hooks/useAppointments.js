import { useMemo } from "react";
import { useAppointmentContext } from "@/context/AppointmentContext";
import useAuth from "./useAuth";
import { timeToMinutes, todayISO } from "@/utils/formatDate";

// Returns all appointments (`appointments`), the ones relevant to the logged-in
// user (`mine`) and today's list sorted by time (`todays`).
export default function useAppointments() {
  const ctx = useAppointmentContext();
  const { user } = useAuth();

  const mine = useMemo(() => {
    if (user?.role === "patient") return ctx.appointments.filter((a) => a.patientId === user.id);
    if (user?.role === "doctor") return ctx.appointments.filter((a) => a.doctorId === user.doctorId);
    return ctx.appointments;
  }, [ctx.appointments, user]);

  const todays = useMemo(() => {
    const today = todayISO();
    return mine
      .filter((a) => a.date === today)
      .sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
  }, [mine]);

  return { ...ctx, mine, todays };
}
