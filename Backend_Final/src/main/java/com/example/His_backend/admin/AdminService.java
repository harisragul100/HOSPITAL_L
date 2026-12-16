package com.example.His_backend.admin;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.His_backend.admin.dto.AdminSummaryResponse;
import com.example.His_backend.admin.dto.CreateDoctorRequest;
import com.example.His_backend.admin.dto.CreateStaffRequest;
import com.example.His_backend.admin.dto.DoctorStatusResponse;
import com.example.His_backend.appointment.Appointment;
import com.example.His_backend.appointment.AppointmentRepository;
import com.example.His_backend.appointment.AppointmentStatus;
import com.example.His_backend.auth.dto.UserInfo;
import com.example.His_backend.common.ApiException;
import com.example.His_backend.doctor.Doctor;
import com.example.His_backend.doctor.DoctorRepository;
import com.example.His_backend.doctor.DoctorScheduleRepository;
import com.example.His_backend.doctor.DoctorService;
import com.example.His_backend.doctor.LeaveRecord;
import com.example.His_backend.doctor.LeaveRepository;
import com.example.His_backend.doctor.dto.DoctorInfo;
import com.example.His_backend.doctor.dto.ScheduleRequest;
import com.example.His_backend.patient.PatientRepository;
import com.example.His_backend.user.Role;
import com.example.His_backend.user.User;
import com.example.His_backend.user.UserRepository;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final StaffProfileRepository staffProfileRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final LeaveRepository leaveRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorService doctorService;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;

    public AdminService(UserRepository userRepository,
                        DoctorRepository doctorRepository,
                        PatientRepository patientRepository,
                        StaffProfileRepository staffProfileRepository,
                        DoctorScheduleRepository scheduleRepository,
                        LeaveRepository leaveRepository,
                        AppointmentRepository appointmentRepository,
                        DoctorService doctorService,
                        PasswordEncoder passwordEncoder,
                        Clock clock) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.staffProfileRepository = staffProfileRepository;
        this.scheduleRepository = scheduleRepository;
        this.leaveRepository = leaveRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorService = doctorService;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
    }

    // ------------------------------------------------------------------ doctor presence board

    /** PRESENT or ON_LEAVE for every active doctor on the given date (default today). */
    @Transactional(readOnly = true)
    public List<DoctorStatusResponse> doctorStatus(LocalDate date) {
        LocalDate day = date != null ? date : LocalDate.now(clock);
        List<DoctorStatusResponse> result = new ArrayList<>();
        for (Doctor d : doctorRepository.findAllActive()) {
            List<LeaveRecord> leaves = leaveRepository.findActiveOn(d.getId(), day);
            boolean onLeave = !leaves.isEmpty();
            LeaveRecord leave = onLeave ? leaves.get(0) : null;
            boolean working = scheduleRepository.findByDoctorIdAndDayOfWeek(d.getId(), day.getDayOfWeek()).isPresent();
            long count = appointmentRepository.countByDoctorIdAndAppointmentDateAndStatusNot(
                    d.getId(), day, AppointmentStatus.CANCELLED);
            result.add(new DoctorStatusResponse(
                    d.getId(),
                    d.getUser().getName(),
                    d.getSpecialization(),
                    onLeave ? DoctorPresence.ON_LEAVE : DoctorPresence.PRESENT,
                    working,
                    leave != null ? leave.getFromDate() : null,
                    leave != null ? leave.getToDate() : null,
                    leave != null ? leave.getReason() : null,
                    count));
        }
        result.sort(Comparator.comparing(DoctorStatusResponse::name, String.CASE_INSENSITIVE_ORDER));
        return result;
    }

    @Transactional(readOnly = true)
    public AdminSummaryResponse summary() {
        LocalDate today = LocalDate.now(clock);
        List<DoctorStatusResponse> doctors = doctorStatus(today);
        long onLeave = doctors.stream().filter(d -> d.status() == DoctorPresence.ON_LEAVE).count();
        return new AdminSummaryResponse(
                today,
                doctors.size(),
                doctors.size() - onLeave,
                onLeave,
                patientRepository.count(),
                appointmentRepository.countByAppointmentDateAndStatusNot(today, AppointmentStatus.CANCELLED));
    }

    // ------------------------------------------------------------------ account management

    @Transactional
    public UserInfo createDoctor(CreateDoctorRequest req) {
        String email = normalizeEmail(req.email());
        requireNewEmail(email);

        User user = newUser(req.name(), email, req.password(), Role.DOCTOR);
        userRepository.save(user);

        Doctor doctor = new Doctor();
        doctor.setUser(user);
        doctor.setSpecialization(req.specialization().trim());
        doctor.setQualification(req.qualification());
        doctor.setFee(req.fee());
        doctor.setExperience(req.experience());
        doctorRepository.save(doctor);

        List<ScheduleRequest> schedule = (req.schedule() == null || req.schedule().isEmpty())
                ? defaultSchedule()
                : req.schedule();
        for (ScheduleRequest s : schedule) {
            doctorService.saveSchedule(doctor, s);
        }
        return new UserInfo(user.getId(), user.getName(), user.getEmail(), Role.DOCTOR, null, doctor.getId());
    }

    @Transactional
    public UserInfo createStaff(CreateStaffRequest req) {
        if (req.staffType() == StaffType.MANAGER) {
            throw ApiException.badRequest("INVALID_STAFF_TYPE", "staffType must be FINANCE or PHARMACY");
        }
        String email = normalizeEmail(req.email());
        requireNewEmail(email);

        User user = newUser(req.name(), email, req.password(), Role.ADMIN);
        userRepository.save(user);

        StaffProfile profile = new StaffProfile();
        profile.setUser(user);
        profile.setStaffType(req.staffType());
        staffProfileRepository.save(profile);

        return new UserInfo(user.getId(), user.getName(), user.getEmail(), Role.ADMIN,
                req.staffType().name(), profile.getId());
    }

    @Transactional(readOnly = true)
    public List<UserInfo> listStaff() {
        return staffProfileRepository.findAllByOrderByIdAsc().stream()
                .map(sp -> new UserInfo(sp.getUser().getId(), sp.getUser().getName(), sp.getUser().getEmail(),
                        Role.ADMIN, sp.getStaffType().name(), sp.getId()))
                .toList();
    }

    /** Enable or disable any account (a disabled user cannot sign in). You cannot disable yourself. */
    @Transactional
    public void setActive(Long currentUserId, Long targetUserId, boolean active) {
        if (currentUserId.equals(targetUserId) && !active) {
            throw ApiException.badRequest("CANNOT_DISABLE_SELF", "You cannot disable your own account");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> ApiException.notFound("USER_NOT_FOUND", "User not found"));
        user.setActive(active);
    }

    // ------------------------------------------------------------------ doctors & attendance

    /** All active doctors with fee, experience, attendance and booking status (admin tables). */
    @Transactional(readOnly = true)
    public List<DoctorInfo> listDoctors() {
        return doctorService.listForPatients(null);
    }

    /**
     * Attendance for TODAY. ON_LEAVE creates a one-day leave and cancels today's still-booked visits;
     * PRESENT removes today from any leave that covers it (a longer leave is split around today).
     */
    @Transactional
    public DoctorInfo setAttendance(Long doctorId, DoctorPresence status) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> ApiException.notFound("DOCTOR_NOT_FOUND", "Doctor not found"));
        LocalDate today = LocalDate.now(clock);

        if (status == DoctorPresence.ON_LEAVE) {
            if (!leaveRepository.hasLeaveBetween(doctorId, today, today)) {
                LeaveRecord leave = new LeaveRecord();
                leave.setDoctor(doctor);
                leave.setFromDate(today);
                leave.setToDate(today);
                leave.setReason("Marked on leave by admin");
                leaveRepository.save(leave);
            }
            for (Appointment a : appointmentRepository.findByDoctorIdAndStatusAndAppointmentDateBetween(
                    doctorId, AppointmentStatus.BOOKED, today, today)) {
                a.setStatus(AppointmentStatus.CANCELLED);
                a.setCancelReason("Doctor on leave");
            }
        } else {
            for (LeaveRecord leave : leaveRepository.findActiveOn(doctorId, today)) {
                removeDayFromLeave(leave, today);
            }
        }
        return doctorService.toInfo(doctor, today);
    }

    private void removeDayFromLeave(LeaveRecord leave, LocalDate day) {
        boolean startsToday = leave.getFromDate().equals(day);
        boolean endsToday = leave.getToDate().equals(day);
        if (startsToday && endsToday) {
            leaveRepository.delete(leave);
        } else if (startsToday) {
            leave.setFromDate(day.plusDays(1));
        } else if (endsToday) {
            leave.setToDate(day.minusDays(1));
        } else {
            LeaveRecord tail = new LeaveRecord();
            tail.setDoctor(leave.getDoctor());
            tail.setFromDate(day.plusDays(1));
            tail.setToDate(leave.getToDate());
            tail.setReason(leave.getReason());
            leave.setToDate(day.minusDays(1));
            leaveRepository.save(tail);
        }
    }

    /** Removes a finance / pharmacy staff account. Administrator (MANAGER) accounts cannot be removed. */
    @Transactional
    public void deleteStaff(Long currentUserId, Long targetUserId) {
        if (currentUserId.equals(targetUserId)) {
            throw ApiException.badRequest("CANNOT_REMOVE_SELF", "You cannot remove your own account");
        }
        StaffProfile profile = staffProfileRepository.findByUserId(targetUserId)
                .orElseThrow(() -> ApiException.notFound("STAFF_NOT_FOUND", "Staff member not found"));
        if (profile.getStaffType() == StaffType.MANAGER) {
            throw ApiException.badRequest("CANNOT_REMOVE_MANAGER", "Administrator accounts cannot be removed");
        }
        User user = profile.getUser();
        staffProfileRepository.delete(profile);
        userRepository.delete(user);
    }

    // ------------------------------------------------------------------ helpers

    private User newUser(String name, String email, String rawPassword, Role role) {
        User user = new User();
        user.setName(name.trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setActive(true);
        return user;
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private void requireNewEmail(String email) {
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("EMAIL_EXISTS", "An account with this email already exists");
        }
    }

    private List<ScheduleRequest> defaultSchedule() {
        List<ScheduleRequest> list = new ArrayList<>();
        DayOfWeek[] days = {DayOfWeek.MONDAY, DayOfWeek.TUESDAY, DayOfWeek.WEDNESDAY,
                DayOfWeek.THURSDAY, DayOfWeek.FRIDAY, DayOfWeek.SATURDAY};
        for (DayOfWeek day : days) {
            list.add(new ScheduleRequest(day, LocalTime.of(9, 0), LocalTime.of(13, 0), 30));
        }
        return list;
    }
}
