package com.example.His_backend.prescription;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.His_backend.appointment.Appointment;
import com.example.His_backend.appointment.AppointmentRepository;
import com.example.His_backend.appointment.AppointmentStatus;
import com.example.His_backend.common.ApiException;
import com.example.His_backend.doctor.Doctor;
import com.example.His_backend.doctor.DoctorService;
import com.example.His_backend.finance.InvoiceService;
import com.example.His_backend.patient.Patient;
import com.example.His_backend.patient.PatientService;
import com.example.His_backend.prescription.dto.PrescriptionItemRequest;
import com.example.His_backend.prescription.dto.PrescriptionRequest;
import com.example.His_backend.prescription.dto.PrescriptionResponse;

@Service
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorService doctorService;
    private final PatientService patientService;
    private final InvoiceService invoiceService;
    private final Clock clock;

    public PrescriptionService(PrescriptionRepository prescriptionRepository,
                               AppointmentRepository appointmentRepository,
                               DoctorService doctorService,
                               PatientService patientService,
                               InvoiceService invoiceService,
                               Clock clock) {
        this.prescriptionRepository = prescriptionRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorService = doctorService;
        this.patientService = patientService;
        this.invoiceService = invoiceService;
        this.clock = clock;
    }

    /**
     * Doctor writes the prescription for one of THEIR appointments.
     * Writing it also marks a still-BOOKED appointment as CONSULTED.
     */
    @Transactional
    public PrescriptionResponse create(Long doctorUserId, Long appointmentId, PrescriptionRequest req) {
        Doctor doctor = doctorService.requireDoctor(doctorUserId);
        Appointment appointment = appointmentRepository.findByIdAndDoctorId(appointmentId, doctor.getId())
                .orElseThrow(() -> ApiException.notFound("APPOINTMENT_NOT_FOUND", "Appointment not found"));

        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw ApiException.conflict("APPOINTMENT_CANCELLED", "Cannot prescribe for a cancelled appointment");
        }
        if (appointment.getAppointmentDate().isAfter(LocalDate.now(clock))) {
            throw ApiException.badRequest("FUTURE_APPOINTMENT", "This appointment is in the future");
        }
        if (prescriptionRepository.existsByAppointmentId(appointmentId)) {
            throw ApiException.conflict("PRESCRIPTION_EXISTS", "A prescription already exists for this appointment");
        }

        Prescription prescription = new Prescription();
        prescription.setAppointment(appointment);
        prescription.setDoctor(doctor);
        prescription.setPatient(appointment.getPatient());
        prescription.setDiagnosis(req.diagnosis());
        prescription.setNotes(req.notes());
        for (PrescriptionItemRequest ir : req.items()) {
            PrescriptionItem item = new PrescriptionItem();
            item.setMedicineName(ir.medicineName().trim());
            item.setDosage(ir.dosage());
            item.setFrequency(ir.frequency());
            item.setDuration(ir.duration());
            item.setInstructions(ir.instructions());
            prescription.addItem(item);
        }
        prescriptionRepository.save(prescription);

        if (appointment.getStatus() == AppointmentStatus.BOOKED) {
            appointment.setStatus(AppointmentStatus.CONSULTED);
        }
        invoiceService.createForAppointment(appointment);   // no-op if the invoice already exists
        return PrescriptionResponse.from(prescription);
    }

    /** Every prescription this doctor has written, newest first. */
    @Transactional(readOnly = true)
    public List<PrescriptionResponse> listForDoctor(Long doctorUserId) {
        Doctor doctor = doctorService.requireDoctor(doctorUserId);
        return prescriptionRepository.findByDoctorIdOrderByCreatedAtDesc(doctor.getId())
                .stream().map(PrescriptionResponse::from).toList();
    }

    /** Doctor re-opens the prescription they wrote for an appointment. */
    @Transactional(readOnly = true)
    public PrescriptionResponse getForDoctor(Long doctorUserId, Long appointmentId) {
        Doctor doctor = doctorService.requireDoctor(doctorUserId);
        return prescriptionRepository.findByAppointmentIdAndDoctorId(appointmentId, doctor.getId())
                .map(PrescriptionResponse::from)
                .orElseThrow(() -> ApiException.notFound("PRESCRIPTION_NOT_FOUND", "No prescription for this appointment"));
    }

    /** Patient sees ONLY their own prescriptions (patient id comes from the login token, never from the request). */
    @Transactional(readOnly = true)
    public List<PrescriptionResponse> listForPatient(Long patientUserId) {
        Patient patient = patientService.requirePatient(patientUserId);
        return prescriptionRepository.findByPatientIdOrderByCreatedAtDesc(patient.getId())
                .stream().map(PrescriptionResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PrescriptionResponse getForPatient(Long patientUserId, Long prescriptionId) {
        Patient patient = patientService.requirePatient(patientUserId);
        return prescriptionRepository.findByIdAndPatientId(prescriptionId, patient.getId())
                .map(PrescriptionResponse::from)
                .orElseThrow(() -> ApiException.notFound("PRESCRIPTION_NOT_FOUND", "Prescription not found"));
    }
}
