import api from "./api";
import { mapPrescription } from "./mappers";

const prescriptionService = {
  // The signed-in patient's own prescriptions (the backend uses the login token)
  async forPatient() {
    const { data } = await api.get("/patient/prescriptions");
    return data.map(mapPrescription);
  },

  // Prescriptions written by the signed-in doctor
  async forDoctor() {
    const { data } = await api.get("/doctor/prescriptions");
    return data.map(mapPrescription);
  },

  async add({ appointment, diagnosis, medicines, notes }) {
    const { data } = await api.post(`/doctor/appointments/${appointment.id}/prescription`, {
      diagnosis,
      notes: notes || null,
      items: medicines.map((m) => ({
        medicineName: m.name,
        dosage: m.dosage || null,
        frequency: m.frequency || null,
        duration: m.duration || null,
      })),
    });
    return mapPrescription(data);
  },
};

export default prescriptionService;
