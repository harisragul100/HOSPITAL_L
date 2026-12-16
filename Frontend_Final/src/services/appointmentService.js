import api, { currentRole } from "./api";
import { mapAppointment } from "./mappers";
import { to12h, to24h, todayISO } from "@/utils/formatDate";

const appointmentService = {
  // Patient: own appointments. Doctor: all own appointments. Admin: today's appointments of every doctor.
  async getAll() {
    const role = currentRole();
    const url =
      role === "patient" ? "/patient/appointments" : role === "doctor" ? "/doctor/appointments/all" : "/admin/appointments";
    const { data } = await api.get(url);
    return data.map(mapAppointment);
  },

  // Free / taken time slots of one doctor on one date
  async slots(doctorId, date = todayISO()) {
    const { data } = await api.get(`/patient/doctors/${doctorId}/slots`, { params: { date } });
    return {
      available: data.available,
      message: data.message,
      slots: data.slots.map((s) => ({ time: to12h(s.startTime), available: s.available })),
    };
  },

  // Books today. A doctor who is not available gets "Doctor not available today" from the backend.
  async book({ doctorId, time, reason }) {
    const { data } = await api.post("/patient/appointments", {
      doctorId: Number(doctorId),
      date: todayISO(),
      startTime: to24h(time),
      reason: reason || null,
    });
    return mapAppointment(data);
  },

  // Patient cancels; doctor marks Consulted or No-show (-> Cancelled)
  async updateStatus(id, status) {
    const role = currentRole();
    if (role === "patient" && status === "Cancelled") {
      await api.patch(`/patient/appointments/${id}/cancel`);
    } else if (role === "doctor" && status === "Consulted") {
      await api.patch(`/doctor/appointments/${id}/consulted`);
    } else if (role === "doctor" && status === "Cancelled") {
      await api.patch(`/doctor/appointments/${id}/no-show`);
    } else {
      throw new Error("That change is not allowed for your account.");
    }
  },
};

export default appointmentService;
