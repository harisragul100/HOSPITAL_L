import api from "./api";
import { mapUser, staffToBack, staffToFront } from "./mappers";

// Patients also need their profile fields (phone, age, ...) in the stored user
const withProfile = async (info) => {
  if (info.role !== "PATIENT") return mapUser(info);
  const { data: profile } = await api.get("/patient/me");
  return mapUser(info, profile);
};

const authService = {
  // No role is sent: the backend finds the account and tells us whether it is a
  // patient, doctor or admin, and the login form opens the matching dashboard.
  async login(email, password) {
    const { data } = await api.post("/auth/login", {
      email: email.trim(),
      password,
    });
    localStorage.setItem("his_token", data.token);
    return withProfile(data.user);
  },

  async registerPatient(form) {
    const { data } = await api.post("/auth/register", {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      phone: form.phone,
      age: Number(form.age),
      gender: form.gender,
      address: form.address,
    });
    localStorage.setItem("his_token", data.token);
    return withProfile(data.user);
  },

  // Restores / checks the session from the saved token
  async me() {
    const { data } = await api.get("/auth/me");
    return data;
  },

  async updateProfile(id, changes) {
    const { data: p } = await api.put("/patient/me", {
      name: changes.name,
      phone: changes.phone || null,
      age: changes.age === "" || changes.age == null ? null : Number(changes.age),
      gender: changes.gender,
      address: changes.address || null,
    });
    const stored = JSON.parse(localStorage.getItem("his_user"));
    return { ...stored, name: p.name, phone: p.phone || "", age: p.age ?? "", gender: p.gender || "Male", address: p.address || "" };
  },

  async getStaff() {
    const { data } = await api.get("/admin/staff");
    return data.map((s) => ({ id: String(s.id), name: s.name, email: s.email, staffType: staffToFront(s.staffType) }));
  },

  async addStaff(form) {
    await api.post("/admin/staff", {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      staffType: staffToBack(form.staffType),
    });
  },

  async removeStaff(id) {
    await api.delete(`/admin/staff/${id}`);
  },
};

export default authService;
