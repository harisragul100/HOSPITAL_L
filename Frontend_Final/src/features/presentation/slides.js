// Content of the project presentation (taken from hospital_information_system.pptx).
// Each slide has a `type`, which decides how PresentationPage draws it.

const CODE_CONSULTED = `// BOOKED -> CONSULTED
public AppointmentResponse markConsulted(
    Long doctorUserId, Long appointmentId) {
  Appointment a = requireOwnBookedAppointment(
      doctorUserId, appointmentId);
  a.setStatus(AppointmentStatus.CONSULTED);
  // bill for the finance desk
  invoiceService.createForAppointment(a);
  return AppointmentResponse.from(a);
}

// BOOKED -> CANCELLED (patient did not come)
a.setStatus(AppointmentStatus.CANCELLED);
a.setCancelReason("Patient did not show up");`;

const CODE_PRESCRIPTION = `// only the doctor's own appointment
Appointment appointment =
  appointmentRepository.findByIdAndDoctorId(
    appointmentId, doctor.getId())
  .orElseThrow(...);

if (appointment.getStatus() == CANCELLED)
  throw ApiException.conflict(
    "APPOINTMENT_CANCELLED", "...");

Prescription p = new Prescription();
p.setDiagnosis(req.diagnosis());
for (PrescriptionItemRequest ir : req.items())
  p.addItem(toItem(ir));  // medicine, dosage
prescriptionRepository.save(p);
// writing it also marks the visit CONSULTED
appointment.setStatus(CONSULTED);`;

export const slides = [
  {
    type: "title",
    title: "HOSPITAL INFORMATION SYSTEM",
    members: ["Haris Ragul P V", "Arif Basha S", "Iqlas T H"],
    notes:
      "Good morning everyone. We are Haris Ragul, Arif Basha and Iqlas. Our project is a Hospital Information System.",
  },
  {
    type: "bullets",
    title: "Abstract",
    items: [
      "Hospitals lose a lot of time to queues, paper registers and phone calls.",
      "Our Hospital Information System brings everything onto one website.",
      "Patients create an account, book same-day appointments and view their prescriptions.",
      "Doctors see their daily appointments, mark visits as Consulted or No-show and write prescriptions.",
      "The admin team handles doctor attendance and leave, billing and pharmacy stock.",
      "Every user logs in on one page and sees only the dashboard for their role.",
      "Keywords: hospital, appointment, prescription, dashboard, JWT login.",
    ],
    notes:
      "Hospitals still lose time on queues and paperwork. We built one website where patients, doctors and admin staff each get their own dashboard, and everyone logs in from the same page.",
  },
  {
    type: "two-columns",
    title: "Existing system",
    left: {
      heading: "How it works today",
      items: [
        "Patients stand in queues or phone the hospital for a time slot.",
        "Prescriptions are written on paper.",
        "Doctor availability is known only at the hospital.",
        "Appointments, billing and medicine stock are in separate registers.",
      ],
    },
    right: {
      heading: "Drawbacks",
      items: [
        "Time wasted for patients and staff.",
        "Paper slips can be lost or hard to read.",
        "Patients may travel and find the doctor on leave.",
        "Hard to track bills and medicine stock.",
        "No single place to see the full picture.",
      ],
    },
    notes:
      "Today most hospitals work with queues, phone calls and paper records. This wastes time, and records can be lost or hard to read.",
  },
  {
    type: "two-columns",
    title: "Proposed system",
    left: {
      heading: "Features",
      items: [
        "Patient: create an account, book a same-day slot with an available doctor, view prescriptions.",
        "Doctor: see today's appointments, mark Consulted or No-show, write prescriptions, set weekly hours.",
        "Admin and staff: doctor attendance and leave, billing and invoices, medicine stock.",
      ],
    },
    right: {
      heading: "Advantages",
      items: [
        "Saves time with same-day booking.",
        "Prescriptions are always available online.",
        "Role-based login keeps data private.",
        "Missed appointments are cancelled automatically.",
      ],
    },
    footer:
      "Built with: React, Tailwind CSS (frontend), Spring Boot in Java (backend), PostgreSQL (database), JWT (secure login).",
    notes:
      "Three kinds of users, one website. The frontend is React with Tailwind, the backend is Spring Boot with PostgreSQL, and login uses JWT. Appointments nobody marks are cancelled automatically after a grace time.",
  },
  {
    type: "screens",
    title: "Screenshots of the project",
    images: [
      { src: "/presentation/doctor-dashboard.jpg", caption: "Doctor dashboard" },
      { src: "/presentation/patient-booking.jpg", caption: "Patient: book appointment" },
      { src: "/presentation/admin-dashboard.jpg", caption: "Admin dashboard" },
    ],
    footer: "Screens shown with sample data.",
    notes: "These are screens from our running project with sample data.",
  },
  {
    type: "code",
    title: "Sample coding",
    blocks: [
      { heading: "Appointments: Consulted / No-show", code: CODE_CONSULTED },
      { heading: "Prescription: write for a patient", code: CODE_PRESCRIPTION },
    ],
    footer: "Code is shortened a little to fit the slide.",
    notes:
      "On the doctor page, one click marks a visit Consulted and creates the bill for the finance desk. If the patient does not come, the doctor marks No-show and the appointment is cancelled. Writing a prescription is only allowed for the doctor's own, non-cancelled appointment, and it also marks the visit as consulted.",
  },
  {
    type: "bullets",
    title: "Future scope",
    items: [
      "SMS or email reminders before an appointment.",
      "Online payment of bills, with receipts for patients.",
      "Lab test reports and results shown on the patient page.",
      "Complete medical history of each patient for doctors.",
      "Video consultation for patients who cannot travel.",
      "Ward and bed management for admitted patients.",
      "Mobile app for patients and doctors.",
      "Support for more languages, such as Tamil and English.",
    ],
    notes:
      "These are the improvements we plan next: reminders, online payments, lab reports, patient history, video consultation, bed management, a mobile app and more languages.",
  },
  {
    type: "bullets",
    title: "Conclusion",
    items: [
      "The Hospital Information System replaces queues and paper with one simple website.",
      "Patients book faster and never lose a prescription.",
      "Doctors see their day clearly and finish a visit in one click.",
      "Admin staff manage attendance, billing and medicines in one place.",
      "The system saves time, reduces errors and keeps hospital records organised.",
    ],
    notes:
      "To conclude, our system makes a hospital visit simpler and faster for patients, doctors and staff.",
  },
  { type: "thanks", title: "Thank you!", notes: "Thank you for listening." },
];
