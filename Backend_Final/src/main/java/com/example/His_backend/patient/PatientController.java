package com.example.His_backend.patient;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.example.His_backend.appointment.AppointmentService;
import com.example.His_backend.appointment.SlotService;
import com.example.His_backend.appointment.dto.AppointmentResponse;
import com.example.His_backend.appointment.dto.BookAppointmentRequest;
import com.example.His_backend.appointment.dto.SlotsResponse;
import com.example.His_backend.doctor.DoctorService;
import com.example.His_backend.doctor.dto.DoctorInfo;
import com.example.His_backend.patient.dto.PatientProfileResponse;
import com.example.His_backend.patient.dto.UpdatePatientRequest;
import com.example.His_backend.prescription.PrescriptionService;
import com.example.His_backend.prescription.dto.PrescriptionResponse;

/** Everything a logged-in PATIENT can do. The patient is always taken from the login token. */
@RestController
@RequestMapping("/api/patient")
public class PatientController {

    private final PatientService patientService;
    private final DoctorService doctorService;
    private final SlotService slotService;
    private final AppointmentService appointmentService;
    private final PrescriptionService prescriptionService;

    public PatientController(PatientService patientService,
                             DoctorService doctorService,
                             SlotService slotService,
                             AppointmentService appointmentService,
                             PrescriptionService prescriptionService) {
        this.patientService = patientService;
        this.doctorService = doctorService;
        this.slotService = slotService;
        this.appointmentService = appointmentService;
        this.prescriptionService = prescriptionService;
    }

    private Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    @GetMapping("/me")
    public PatientProfileResponse me(@AuthenticationPrincipal Jwt jwt) {
        return patientService.getProfile(userId(jwt));
    }

    @PutMapping("/me")
    public PatientProfileResponse updateMe(@AuthenticationPrincipal Jwt jwt,
                                           @Valid @RequestBody UpdatePatientRequest request) {
        return patientService.updateProfile(userId(jwt), request);
    }

    /** Doctors to choose from; each shows availableToday and "Doctor not available today" when not. */
    @GetMapping("/doctors")
    public List<DoctorInfo> doctors(@RequestParam(required = false) String specialization) {
        return doctorService.listForPatients(specialization);
    }

    /** Time slots of one doctor on one date (free / booked), or available=false with a message. */
    @GetMapping("/doctors/{doctorId}/slots")
    public SlotsResponse slots(@PathVariable Long doctorId,
                               @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return slotService.getSlots(doctorId, date);
    }

    @PostMapping("/appointments")
    public ResponseEntity<AppointmentResponse> book(@AuthenticationPrincipal Jwt jwt,
                                                    @Valid @RequestBody BookAppointmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(appointmentService.book(userId(jwt), request));
    }

    @GetMapping("/appointments")
    public List<AppointmentResponse> myAppointments(@AuthenticationPrincipal Jwt jwt) {
        return appointmentService.listForPatient(userId(jwt));
    }

    @PatchMapping("/appointments/{id}/cancel")
    public AppointmentResponse cancel(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return appointmentService.cancelByPatient(userId(jwt), id);
    }

    @GetMapping("/prescriptions")
    public List<PrescriptionResponse> myPrescriptions(@AuthenticationPrincipal Jwt jwt) {
        return prescriptionService.listForPatient(userId(jwt));
    }

    @GetMapping("/prescriptions/{id}")
    public PrescriptionResponse prescription(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return prescriptionService.getForPatient(userId(jwt), id);
    }
}
