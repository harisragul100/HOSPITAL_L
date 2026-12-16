package com.example.His_backend.appointment;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.His_backend.appointment.dto.AppointmentResponse;
import com.example.His_backend.appointment.dto.BookAppointmentRequest;
import com.example.His_backend.appointment.dto.DoctorDayResponse;
import com.example.His_backend.common.ApiException;
import com.example.His_backend.doctor.Doctor;
import com.example.His_backend.doctor.DoctorSchedule;
import com.example.His_backend.doctor.DoctorService;
import com.example.His_backend.finance.InvoiceService;
import com.example.His_backend.patient.Patient;
import com.example.His_backend.patient.PatientService;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientService patientService;
    private final DoctorService doctorService;
    private final SlotService slotService;
    private final InvoiceService invoiceService;
    private final Clock clock;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              PatientService patientService,
                              DoctorService doctorService,
                              SlotService slotService,
                              InvoiceService invoiceService,
                              Clock clock) {
        this.appointmentRepository = appointmentRepository;
        this.patientService = patientService;
        this.doctorService = doctorService;
        this.slotService = slotService;
        this.invoiceService = invoiceService;
        this.clock = clock;
    }

    // ================================================================== patient side

    /**
     * Books a slot. If the doctor is on leave / not working that day the patient gets
     * 409 DOCTOR_UNAVAILABLE ("Doctor not available today"); otherwise the appointment is fixed (BOOKED).
     */
    @Transactional
    public AppointmentResponse book(Long patientUserId, BookAppointmentRequest req) {
        Patient patient = patientService.requirePatient(patientUserId);
        Doctor doctor = slotService.findActiveDoctor(req.doctorId());

        DoctorSchedule schedule = slotService.requireBookableSchedule(doctor, req.date());

        LocalTime start = req.startTime().withSecond(0).withNano(0);
        List<LocalTime> validStarts = SlotCalculator.generateStartTimes(
                schedule.getStartTime(), schedule.getEndTime(), schedule.getSlotMinutes());
        if (!validStarts.contains(start)) {
            throw ApiException.badRequest("INVALID_SLOT", "That is not a valid time slot for this doctor");
        }

        LocalDateTime now = LocalDateTime.now(clock);
        if (req.date().equals(now.toLocalDate()) && !start.isAfter(now.toLocalTime())) {
            throw ApiException.badRequest("SLOT_PASSED", "That time has already passed");
        }

        if (appointmentRepository.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatusNot(
                doctor.getId(), req.date(), start, AppointmentStatus.CANCELLED)) {
            throw ApiException.conflict("SLOT_TAKEN", "This slot is already booked. Please choose another time.");
        }

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDate(req.date());
        appointment.setStartTime(start);
        appointment.setEndTime(start.plusMinutes(schedule.getSlotMinutes()));
        appointment.setStatus(AppointmentStatus.BOOKED);
        appointment.setReason(req.reason());

        try {
            // flush now so the unique index catches two patients booking the same slot at the same moment
            appointmentRepository.saveAndFlush(appointment);
        } catch (DataIntegrityViolationException ex) {
            throw ApiException.conflict("SLOT_TAKEN",
                    "This slot was just booked by someone else. Please choose another time.");
        }
        return AppointmentResponse.from(appointment);
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> listForPatient(Long patientUserId) {
        Patient patient = patientService.requirePatient(patientUserId);
        return appointmentRepository.findByPatientIdOrderByAppointmentDateDescStartTimeDesc(patient.getId())
                .stream().map(AppointmentResponse::from).toList();
    }

    @Transactional
    public AppointmentResponse cancelByPatient(Long patientUserId, Long appointmentId) {
        Patient patient = patientService.requirePatient(patientUserId);
        Appointment a = appointmentRepository.findByIdAndPatientId(appointmentId, patient.getId())
                .orElseThrow(() -> ApiException.notFound("APPOINTMENT_NOT_FOUND", "Appointment not found"));
        if (a.getStatus() != AppointmentStatus.BOOKED) {
            throw ApiException.conflict("NOT_CANCELLABLE", "Only booked appointments can be cancelled");
        }
        a.setStatus(AppointmentStatus.CANCELLED);
        a.setCancelReason("Cancelled by patient");
        return AppointmentResponse.from(a);
    }

    // ================================================================== doctor side

    /** All of the doctor's appointments for a day (default: today), in time order, with status counts. */
    @Transactional(readOnly = true)
    public DoctorDayResponse dayForDoctor(Long doctorUserId, LocalDate date) {
        Doctor doctor = doctorService.requireDoctor(doctorUserId);
        LocalDate day = date != null ? date : LocalDate.now(clock);
        List<AppointmentResponse> list = appointmentRepository
                .findByDoctorIdAndAppointmentDateOrderByStartTime(doctor.getId(), day)
                .stream().map(AppointmentResponse::from).toList();
        long booked = list.stream().filter(a -> a.status() == AppointmentStatus.BOOKED).count();
        long consulted = list.stream().filter(a -> a.status() == AppointmentStatus.CONSULTED).count();
        long cancelled = list.stream().filter(a -> a.status() == AppointmentStatus.CANCELLED).count();
        return new DoctorDayResponse(day, list.size(), booked, consulted, cancelled, list);
    }

    /** Every appointment of the doctor, newest first (patient history, calendar). */
    @Transactional(readOnly = true)
    public List<AppointmentResponse> allForDoctor(Long doctorUserId) {
        Doctor doctor = doctorService.requireDoctor(doctorUserId);
        return appointmentRepository.findByDoctorIdOrderByAppointmentDateDescStartTimeDesc(doctor.getId())
                .stream().map(AppointmentResponse::from).toList();
    }

    /** Every doctor's appointments on one date (admin dashboard). */
    @Transactional(readOnly = true)
    public List<AppointmentResponse> allForDate(LocalDate date) {
        LocalDate day = date != null ? date : LocalDate.now(clock);
        return appointmentRepository.findByAppointmentDateOrderByStartTime(day)
                .stream().map(AppointmentResponse::from).toList();
    }

    /** BOOKED -> CONSULTED */
    @Transactional
    public AppointmentResponse markConsulted(Long doctorUserId, Long appointmentId) {
        Appointment a = requireOwnBookedAppointment(doctorUserId, appointmentId);
        if (a.getAppointmentDate().isAfter(LocalDate.now(clock))) {
            throw ApiException.badRequest("FUTURE_APPOINTMENT", "This appointment is in the future");
        }
        a.setStatus(AppointmentStatus.CONSULTED);
        invoiceService.createForAppointment(a);   // bill for the finance desk
        return AppointmentResponse.from(a);
    }

    /** BOOKED -> CANCELLED because the patient did not show up. */
    @Transactional
    public AppointmentResponse markNoShow(Long doctorUserId, Long appointmentId) {
        Appointment a = requireOwnBookedAppointment(doctorUserId, appointmentId);
        LocalDateTime now = LocalDateTime.now(clock);
        LocalDateTime startsAt = LocalDateTime.of(a.getAppointmentDate(), a.getStartTime());
        if (now.isBefore(startsAt)) {
            throw ApiException.badRequest("TOO_EARLY", "You can mark a no-show only after the appointment time has started");
        }
        a.setStatus(AppointmentStatus.CANCELLED);
        a.setCancelReason("Patient did not show up");
        return AppointmentResponse.from(a);
    }

    private Appointment requireOwnBookedAppointment(Long doctorUserId, Long appointmentId) {
        Doctor doctor = doctorService.requireDoctor(doctorUserId);
        Appointment a = appointmentRepository.findByIdAndDoctorId(appointmentId, doctor.getId())
                .orElseThrow(() -> ApiException.notFound("APPOINTMENT_NOT_FOUND", "Appointment not found"));
        if (a.getStatus() != AppointmentStatus.BOOKED) {
            throw ApiException.conflict("INVALID_STATUS", "This appointment is already " + a.getStatus());
        }
        return a;
    }
}
