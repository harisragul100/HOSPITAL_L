import { to12h } from "@/utils/formatDate";

/* Converts backend responses into the shapes the screens already use
   (string ids, "Booked"/"Consulted"/"Cancelled", "09:30 AM" times, ...). */

const APPT_STATUS = { BOOKED: "Booked", CONSULTED: "Consulted", CANCELLED: "Cancelled" };
const STAFF_FRONT = { MANAGER: "all", FINANCE: "finance", PHARMACY: "pharmacy" };

export const staffToFront = (t) => STAFF_FRONT[t] || null;
export const staffToBack = (t) => ({ all: "MANAGER", finance: "FINANCE", pharmacy: "PHARMACY" }[t]);

export const mapAppointment = (a) => ({
  id: String(a.id),
  patientId: String(a.patientId),
  patientName: a.patientName,
  patientPhone: a.patientPhone,
  doctorId: String(a.doctorId),
  doctorName: a.doctorName,
  speciality: a.specialization,
  date: a.appointmentDate,
  time: to12h(a.startTime),
  startTime: String(a.startTime).slice(0, 5),
  status: APPT_STATUS[a.status] || a.status,
  reason: a.reason || "General consultation",
  cancelReason: a.cancelReason || "",
  createdAt: a.createdAt,
});

export const mapDoctor = (d) => ({
  id: String(d.id),
  userId: String(d.userId),
  name: d.name,
  email: d.email,
  speciality: d.specialization,
  qualification: d.qualification,
  fee: d.fee,
  experience: d.experience,
  status: d.status === "ON_LEAVE" ? "On Leave" : "Present",
  workingToday: d.workingToday,
  bookable: d.bookableToday,
  unavailableReason: d.unavailableReason,
  message: d.message,
});

export const mapPrescription = (p) => ({
  id: `RX-${p.id}`,
  appointmentId: String(p.appointmentId),
  patientId: String(p.patientId),
  patientName: p.patientName,
  doctorId: String(p.doctorId),
  doctorName: p.doctorName,
  date: p.appointmentDate,
  diagnosis: p.diagnosis,
  notes: p.notes || "",
  createdAt: p.createdAt,
  medicines: (p.items || []).map((i) => ({
    name: i.medicineName,
    dosage: i.dosage || "",
    frequency: i.frequency || "",
    duration: i.duration || "",
  })),
  patient: {
    phone: p.patientPhone,
    age: p.patientAge,
    gender: p.patientGender,
    email: p.patientEmail,
    address: p.patientAddress,
  },
});

export const mapInvoice = (i) => ({
  id: `INV-${1000 + i.id}`,
  patientName: i.patientName,
  doctorName: i.doctorName,
  description: i.description,
  amount: i.amount,
  date: i.date,
  status: i.status === "PAID" ? "Paid" : "Pending",
});

export const mapMedicine = (m) => ({
  id: String(m.id),
  name: m.name,
  category: m.category,
  stock: m.stock,
  price: Number(m.price),
  expiry: m.expiry,
});

// Login / sign-up response -> the user object stored in the browser
export const mapUser = (info, patientProfile) => {
  const role = info.role.toLowerCase();
  const base = { userId: String(info.id), role, name: info.name, email: info.email };
  if (role === "patient") {
    return {
      ...base,
      id: String(info.profileId), // appointments & prescriptions are linked by patient id
      phone: patientProfile?.phone || "",
      age: patientProfile?.age ?? "",
      gender: patientProfile?.gender || "Male",
      address: patientProfile?.address || "",
    };
  }
  if (role === "doctor") return { ...base, id: String(info.id), doctorId: String(info.profileId) };
  return { ...base, id: String(info.id), staffType: staffToFront(info.staffType) || "all" };
};
