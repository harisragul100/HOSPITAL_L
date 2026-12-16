package com.example.His_backend.doctor;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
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
import com.example.His_backend.appointment.dto.AppointmentResponse;
import com.example.His_backend.appointment.dto.DoctorDayResponse;
import com.example.His_backend.doctor.dto.DoctorInfo;
import com.example.His_backend.doctor.dto.LeaveRequest;
import com.example.His_backend.doctor.dto.LeaveResponse;
import com.example.His_backend.doctor.dto.ScheduleRequest;
import com.example.His_backend.doctor.dto.ScheduleResponse;
import com.example.His_backend.prescription.PrescriptionService;
import com.example.His_backend.prescription.dto.PrescriptionRequest;
import com.example.His_backend.prescription.dto.PrescriptionResponse;

/** Everything a logged-in DOCTOR can do. The doctor is always taken from the login token. */
@RestController
@RequestMapping("/api/doctor")
public class DoctorController {

    private final DoctorService doctorService;
    private final AppointmentService appointmentService;
    private final PrescriptionService prescriptionService;

    public DoctorController(DoctorService doctorService,
                            AppointmentService appointmentService,
                            PrescriptionService prescriptionService) {
        this.doctorService = doctorService;
        this.appointmentService = appointmentService;
        this.prescriptionService = prescriptionService;
    }

    private Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    @GetMapping("/me")
    public DoctorInfo me(@AuthenticationPrincipal Jwt jwt) {
        return doctorService.getProfile(userId(jwt));
    }

    // ------------------------------------------------------------ appointments

    /** Today's appointments in time order, each with its status (BOOKED / CONSULTED / CANCELLED). */
    @GetMapping("/appointments/today")
    public DoctorDayResponse today(@AuthenticationPrincipal Jwt jwt) {
        return appointmentService.dayForDoctor(userId(jwt), null);
    }

    /** Every appointment of this doctor (newest first): used for patient history and the calendar. */
    @GetMapping("/appointments/all")
    public List<AppointmentResponse> allAppointments(@AuthenticationPrincipal Jwt jwt) {
        return appointmentService.allForDoctor(userId(jwt));
    }

    /** Same for any other date: /api/doctor/appointments?date=2026-12-20 */
    @GetMapping("/appointments")
    public DoctorDayResponse byDate(@AuthenticationPrincipal Jwt jwt,
                                    @RequestParam(required = false)
                                    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return appointmentService.dayForDoctor(userId(jwt), date);
    }

    /** BOOKED -> CONSULTED */
    @PatchMapping("/appointments/{id}/consulted")
    public AppointmentResponse consulted(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return appointmentService.markConsulted(userId(jwt), id);
    }

    /** Patient did not show up: BOOKED -> CANCELLED */
    @PatchMapping("/appointments/{id}/no-show")
    public AppointmentResponse noShow(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return appointmentService.markNoShow(userId(jwt), id);
    }

    // ------------------------------------------------------------ prescriptions

    /** Writes the prescription (and marks the appointment CONSULTED if it was still BOOKED). */
    @PostMapping("/appointments/{id}/prescription")
    public ResponseEntity<PrescriptionResponse> writePrescription(@AuthenticationPrincipal Jwt jwt,
                                                                  @PathVariable Long id,
                                                                  @Valid @RequestBody PrescriptionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(prescriptionService.create(userId(jwt), id, request));
    }

    /** Every prescription this doctor has written. */
    @GetMapping("/prescriptions")
    public List<PrescriptionResponse> myPrescriptions(@AuthenticationPrincipal Jwt jwt) {
        return prescriptionService.listForDoctor(userId(jwt));
    }

    @GetMapping("/appointments/{id}/prescription")
    public PrescriptionResponse viewPrescription(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return prescriptionService.getForDoctor(userId(jwt), id);
    }

    // ------------------------------------------------------------ weekly working hours

    @GetMapping("/schedule")
    public List<ScheduleResponse> schedule(@AuthenticationPrincipal Jwt jwt) {
        return doctorService.getSchedule(userId(jwt));
    }

    @PutMapping("/schedule")
    public ScheduleResponse saveSchedule(@AuthenticationPrincipal Jwt jwt,
                                         @Valid @RequestBody ScheduleRequest request) {
        return doctorService.upsertSchedule(userId(jwt), request);
    }

    @DeleteMapping("/schedule/{day}")
    public ResponseEntity<Void> deleteSchedule(@AuthenticationPrincipal Jwt jwt, @PathVariable DayOfWeek day) {
        doctorService.deleteSchedule(userId(jwt), day);
        return ResponseEntity.noContent().build();
    }

    // ------------------------------------------------------------ leave

    @GetMapping("/leave")
    public List<LeaveResponse> leaves(@AuthenticationPrincipal Jwt jwt) {
        return doctorService.myLeaves(userId(jwt));
    }

    /** Applying leave cancels the doctor's still-BOOKED appointments in that period. */
    @PostMapping("/leave")
    public ResponseEntity<LeaveResponse> applyLeave(@AuthenticationPrincipal Jwt jwt,
                                                    @Valid @RequestBody LeaveRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.applyLeave(userId(jwt), request));
    }

    @DeleteMapping("/leave/{id}")
    public ResponseEntity<Void> cancelLeave(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        doctorService.cancelLeave(userId(jwt), id);
        return ResponseEntity.noContent().build();
    }
}
