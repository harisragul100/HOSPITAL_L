package com.example.His_backend.doctor;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.His_backend.appointment.Appointment;
import com.example.His_backend.appointment.AppointmentRepository;
import com.example.His_backend.appointment.AppointmentStatus;
import com.example.His_backend.appointment.SlotCalculator;
import com.example.His_backend.common.ApiException;
import com.example.His_backend.doctor.dto.DoctorInfo;
import com.example.His_backend.doctor.dto.LeaveRequest;
import com.example.His_backend.doctor.dto.LeaveResponse;
import com.example.His_backend.doctor.dto.ScheduleRequest;
import com.example.His_backend.doctor.dto.ScheduleResponse;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final LeaveRepository leaveRepository;
    private final AppointmentRepository appointmentRepository;
    private final AvailabilityService availabilityService;
    private final Clock clock;

    public DoctorService(DoctorRepository doctorRepository,
                         DoctorScheduleRepository scheduleRepository,
                         LeaveRepository leaveRepository,
                         AppointmentRepository appointmentRepository,
                         AvailabilityService availabilityService,
                         Clock clock) {
        this.doctorRepository = doctorRepository;
        this.scheduleRepository = scheduleRepository;
        this.leaveRepository = leaveRepository;
        this.appointmentRepository = appointmentRepository;
        this.availabilityService = availabilityService;
        this.clock = clock;
    }

    /** Finds the doctor profile of the logged-in user (and makes sure the account is still active). */
    @Transactional(readOnly = true)
    public Doctor requireDoctor(Long userId) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> ApiException.forbidden("NOT_A_DOCTOR", "Doctor profile not found"));
        if (!doctor.getUser().isActive()) {
            throw ApiException.forbidden("ACCOUNT_DISABLED", "Your account has been disabled");
        }
        return doctor;
    }

    @Transactional(readOnly = true)
    public DoctorInfo getProfile(Long userId) {
        return toInfo(requireDoctor(userId), availabilityService.today());
    }

    /** Active doctors (optionally filtered by specialization text) with today's availability. */
    @Transactional(readOnly = true)
    public List<DoctorInfo> listForPatients(String specialization) {
        LocalDate today = availabilityService.today();
        String filter = specialization == null ? "" : specialization.trim().toLowerCase();
        return doctorRepository.findAllActive().stream()
                .filter(d -> filter.isEmpty() || d.getSpecialization().toLowerCase().contains(filter))
                .map(d -> toInfo(d, today))
                .toList();
    }

    /** Builds the doctor view for the frontend. Call inside a transaction (touches the lazy user). */
    @Transactional(readOnly = true)
    public DoctorInfo toInfo(Doctor d, LocalDate day) {
        boolean onLeave = availabilityService.isOnLeave(d.getId(), day);
        boolean working = availabilityService.scheduleOn(d.getId(), day).isPresent();
        String reason = availabilityService.unavailableReason(d, day);
        boolean bookable = reason == null;
        return new DoctorInfo(
                d.getId(),
                d.getUser().getId(),
                d.getUser().getName(),
                d.getUser().getEmail(),
                d.getSpecialization(),
                d.getQualification(),
                d.getFee(),
                d.getExperience(),
                onLeave ? "ON_LEAVE" : "PRESENT",
                working,
                bookable,
                reason,
                bookable ? null : availabilityService.unavailableMessage(day));
    }

    // ------------------------------------------------------------------ weekly schedule

    @Transactional(readOnly = true)
    public List<ScheduleResponse> getSchedule(Long userId) {
        Doctor doctor = requireDoctor(userId);
        return scheduleRepository.findByDoctorId(doctor.getId()).stream()
                .sorted(Comparator.comparingInt(s -> s.getDayOfWeek().getValue()))
                .map(ScheduleResponse::from)
                .toList();
    }

    /** Creates or replaces the working hours of one weekday. */
    @Transactional
    public ScheduleResponse upsertSchedule(Long userId, ScheduleRequest req) {
        Doctor doctor = requireDoctor(userId);
        return saveSchedule(doctor, req);
    }

    /** Shared by the doctor endpoint and by admin when a doctor is created. */
    @Transactional
    public ScheduleResponse saveSchedule(Doctor doctor, ScheduleRequest req) {
        if (!req.endTime().isAfter(req.startTime())) {
            throw ApiException.badRequest("INVALID_SCHEDULE", "endTime must be after startTime");
        }
        if (SlotCalculator.generateStartTimes(req.startTime(), req.endTime(), req.slotMinutes()).isEmpty()) {
            throw ApiException.badRequest("INVALID_SCHEDULE", "The working hours are too short for even one slot");
        }
        DoctorSchedule schedule = scheduleRepository
                .findByDoctorIdAndDayOfWeek(doctor.getId(), req.dayOfWeek())
                .orElseGet(DoctorSchedule::new);
        schedule.setDoctor(doctor);
        schedule.setDayOfWeek(req.dayOfWeek());
        schedule.setStartTime(req.startTime());
        schedule.setEndTime(req.endTime());
        schedule.setSlotMinutes(req.slotMinutes());
        return ScheduleResponse.from(scheduleRepository.save(schedule));
    }

    @Transactional
    public void deleteSchedule(Long userId, DayOfWeek day) {
        Doctor doctor = requireDoctor(userId);
        DoctorSchedule schedule = scheduleRepository.findByDoctorIdAndDayOfWeek(doctor.getId(), day)
                .orElseThrow(() -> ApiException.notFound("SCHEDULE_NOT_FOUND", "No working hours set for " + day));
        scheduleRepository.delete(schedule);
    }

    // ------------------------------------------------------------------ leave

    /**
     * Marks the doctor as on leave. Appointments still BOOKED in that period are cancelled
     * (reason "Doctor on leave") so patients are not left waiting.
     */
    @Transactional
    public LeaveResponse applyLeave(Long userId, LeaveRequest req) {
        Doctor doctor = requireDoctor(userId);
        LocalDate today = LocalDate.now(clock);
        if (req.toDate().isBefore(req.fromDate())) {
            throw ApiException.badRequest("INVALID_LEAVE", "toDate cannot be before fromDate");
        }
        if (req.fromDate().isBefore(today)) {
            throw ApiException.badRequest("INVALID_LEAVE", "Leave cannot start in the past");
        }
        if (leaveRepository.hasLeaveBetween(doctor.getId(), req.fromDate(), req.toDate())) {
            throw ApiException.conflict("LEAVE_OVERLAP", "You already have leave in this period");
        }

        LeaveRecord leave = new LeaveRecord();
        leave.setDoctor(doctor);
        leave.setFromDate(req.fromDate());
        leave.setToDate(req.toDate());
        leave.setReason(req.reason());
        leave = leaveRepository.save(leave);

        List<Appointment> affected = appointmentRepository.findByDoctorIdAndStatusAndAppointmentDateBetween(
                doctor.getId(), AppointmentStatus.BOOKED, req.fromDate(), req.toDate());
        for (Appointment a : affected) {
            a.setStatus(AppointmentStatus.CANCELLED);
            a.setCancelReason("Doctor on leave");
        }
        return LeaveResponse.from(leave, affected.size());
    }

    @Transactional(readOnly = true)
    public List<LeaveResponse> myLeaves(Long userId) {
        Doctor doctor = requireDoctor(userId);
        return leaveRepository.findByDoctorIdOrderByFromDateDesc(doctor.getId()).stream()
                .map(l -> LeaveResponse.from(l, 0))
                .toList();
    }

    @Transactional
    public void cancelLeave(Long userId, Long leaveId) {
        Doctor doctor = requireDoctor(userId);
        LeaveRecord leave = leaveRepository.findByIdAndDoctorId(leaveId, doctor.getId())
                .orElseThrow(() -> ApiException.notFound("LEAVE_NOT_FOUND", "Leave not found"));
        if (!leave.getFromDate().isAfter(LocalDate.now(clock))) {
            throw ApiException.badRequest("LEAVE_STARTED", "Leave has already started and cannot be removed");
        }
        leaveRepository.delete(leave);
    }
}
