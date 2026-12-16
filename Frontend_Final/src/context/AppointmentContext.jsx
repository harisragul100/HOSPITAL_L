import { createContext, useCallback, useContext, useEffect, useState } from "react";
import appointmentService from "@/services/appointmentService";
import useAuth from "@/hooks/useAuth";

const AppointmentContext = createContext(null);

const REFRESH_MS = 60000; // pick up bookings made by other people

export function AppointmentProvider({ children }) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    if (!user) {
      setAppointments([]);
      setLoading(false);
      return;
    }
    try {
      setAppointments(await appointmentService.getAll());
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Load when someone signs in / out, then refresh every minute
  useEffect(() => {
    setLoading(true);
    reload();
    if (!user) return undefined;
    const timer = setInterval(reload, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload, user]);

  const book = async (data) => {
    const appt = await appointmentService.book(data);
    await reload();
    return appt;
  };

  const updateStatus = async (id, status) => {
    try {
      await appointmentService.updateStatus(id, status);
    } catch (err) {
      window.alert(err.message);
    }
    await reload();
  };

  return (
    <AppointmentContext.Provider value={{ appointments, loading, error, reload, book, updateStatus }}>
      {children}
    </AppointmentContext.Provider>
  );
}

export const useAppointmentContext = () => useContext(AppointmentContext);
