package com.example.His_backend.admin;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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

import com.example.His_backend.admin.dto.AdminSummaryResponse;
import com.example.His_backend.admin.dto.AttendanceRequest;
import com.example.His_backend.admin.dto.CreateDoctorRequest;
import com.example.His_backend.admin.dto.CreateStaffRequest;
import com.example.His_backend.admin.dto.DoctorStatusResponse;
import com.example.His_backend.admin.dto.SetActiveRequest;
import com.example.His_backend.appointment.AppointmentService;
import com.example.His_backend.appointment.dto.AppointmentResponse;
import com.example.His_backend.auth.dto.UserInfo;
import com.example.His_backend.doctor.dto.DoctorInfo;

/**
 * All /api/admin/** need role ADMIN (finance, pharmacy and manager staff).
 * Creating accounts and enabling/disabling users additionally needs the MANAGER staff type.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final AppointmentService appointmentService;

    public AdminController(AdminService adminService, AppointmentService appointmentService) {
        this.adminService = adminService;
        this.appointmentService = appointmentService;
    }

    /** All doctors with fee, experience, attendance and today's booking status. */
    @GetMapping("/doctors")
    public List<DoctorInfo> doctors() {
        return adminService.listDoctors();
    }

    /** Mark a doctor PRESENT or ON_LEAVE for today (any admin / staff type). */
    @PutMapping("/doctors/{doctorId}/attendance")
    public DoctorInfo attendance(@PathVariable Long doctorId, @Valid @RequestBody AttendanceRequest request) {
        return adminService.setAttendance(doctorId, request.status());
    }

    /** Today's appointments of every doctor (default today). */
    @GetMapping("/appointments")
    public List<AppointmentResponse> appointments(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return appointmentService.allForDate(date);
    }

    /** Dashboard cards: doctors present / on leave, patients, today's appointments. */
    @GetMapping("/summary")
    public AdminSummaryResponse summary() {
        return adminService.summary();
    }

    /** Every doctor with PRESENT or ON_LEAVE for the date (default today). */
    @GetMapping("/doctors/status")
    public List<DoctorStatusResponse> doctorStatus(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return adminService.doctorStatus(date);
    }

    @PreAuthorize("hasAuthority('STAFF_MANAGER')")
    @PostMapping("/doctors")
    public ResponseEntity<UserInfo> createDoctor(@Valid @RequestBody CreateDoctorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createDoctor(request));
    }

    @PreAuthorize("hasAuthority('STAFF_MANAGER')")
    @GetMapping("/staff")
    public List<UserInfo> listStaff() {
        return adminService.listStaff();
    }

    @PreAuthorize("hasAuthority('STAFF_MANAGER')")
    @PostMapping("/staff")
    public ResponseEntity<UserInfo> createStaff(@Valid @RequestBody CreateStaffRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createStaff(request));
    }

    @PreAuthorize("hasAuthority('STAFF_MANAGER')")
    @DeleteMapping("/staff/{userId}")
    public ResponseEntity<Void> removeStaff(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId) {
        adminService.deleteStaff(Long.valueOf(jwt.getSubject()), userId);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasAuthority('STAFF_MANAGER')")
    @PatchMapping("/users/{userId}/active")
    public ResponseEntity<Void> setActive(@AuthenticationPrincipal Jwt jwt,
                                          @PathVariable Long userId,
                                          @Valid @RequestBody SetActiveRequest request) {
        adminService.setActive(Long.valueOf(jwt.getSubject()), userId, request.active());
        return ResponseEntity.noContent().build();
    }
}
