import api, { currentRole } from "./api";
import { mapDoctor } from "./mappers";

// A doctor can take appointments today only if present (not on leave) and has consultation hours
export const isDoctorAvailable = (d) => !!d.bookable;

const WORK_DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

const doctorService = {
  // Which endpoint to call depends on who is signed in
  async getAll() {
    const role = currentRole();
    if (role === "doctor") {
      const { data } = await api.get("/doctor/me");
      return [mapDoctor(data)];
    }
    const { data } = await api.get(role === "admin" ? "/admin/doctors" : "/patient/doctors");
    return data.map(mapDoctor);
  },

  // Admin: attendance for today ("Present" / "On Leave")
  async updateStatus(id, status) {
    await api.put(`/admin/doctors/${id}/attendance`, {
      status: status === "On Leave" ? "ON_LEAVE" : "PRESENT",
    });
  },

  // Admin: create a doctor account. Hours apply Monday to Saturday.
  async add({ name, speciality, fee, experience, email, password, from = "09:00", to = "17:00", slot = 30 }) {
    const fullName = name.trim().startsWith("Dr.") ? name.trim() : `Dr. ${name.trim()}`;
    await api.post("/admin/doctors", {
      name: fullName,
      email: email.trim(),
      password,
      specialization: speciality.trim(),
      fee: Number(fee),
      experience: Number(experience),
      schedule: WORK_DAYS.map((d) => ({ dayOfWeek: d, startTime: from, endTime: to, slotMinutes: Number(slot) })),
    });
  },

  // Doctor: weekly consultation hours
  async getSchedule() {
    const { data } = await api.get("/doctor/schedule");
    return data.map((s) => ({
      day: s.dayOfWeek,
      from: String(s.startTime).slice(0, 5),
      to: String(s.endTime).slice(0, 5),
      slot: s.slotMinutes,
    }));
  },

  async saveSchedule({ day, from, to, slot }) {
    await api.put("/doctor/schedule", { dayOfWeek: day, startTime: from, endTime: to, slotMinutes: Number(slot) });
  },

  async deleteSchedule(day) {
    await api.delete(`/doctor/schedule/${day}`);
  },
};

export default doctorService;
