export const ROLES = { PATIENT: "patient", DOCTOR: "doctor", ADMIN: "admin" };

export const APPOINTMENT_STATUS = {
  BOOKED: "Booked",
  CONSULTED: "Consulted",
  CANCELLED: "Cancelled",
};

export const DOCTOR_STATUS = { PRESENT: "Present", ON_LEAVE: "On Leave" };

// Admin login covers finance staff and pharmacy staff
export const STAFF_TYPES = { ALL: "all", FINANCE: "finance", PHARMACY: "pharmacy" };

export const HOSPITAL = {
  name: "CareLink Hospital",
  emergency: "+91 75488 58028",
  emergencyTel: "+917548858028", // used for tap-to-call links on phones
  // Optional: fill these in and they appear in the Contact section of the home page
  address: "",
  email: "",
};

export const LOW_STOCK_LIMIT = 30;

// Order shown in the working-hours editor (backend uses the English day names)
export const WEEK_DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
