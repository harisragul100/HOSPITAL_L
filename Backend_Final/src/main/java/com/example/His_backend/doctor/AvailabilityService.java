package com.example.His_backend.doctor;

import java.time.Clock;
import java.time.LocalDate;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Answers "is this doctor working on this date?" (weekly schedule + leave). Doctors are present by default. */
@Service
public class AvailabilityService {

    public static final String ON_LEAVE = "ON_LEAVE";
    public static final String NO_HOURS_TODAY = "NO_HOURS_TODAY";

    private final LeaveRepository leaveRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final Clock clock;

    public AvailabilityService(LeaveRepository leaveRepository,
                               DoctorScheduleRepository scheduleRepository,
                               Clock clock) {
        this.leaveRepository = leaveRepository;
        this.scheduleRepository = scheduleRepository;
        this.clock = clock;
    }

    public LocalDate today() {
        return LocalDate.now(clock);
    }

    @Transactional(readOnly = true)
    public boolean isOnLeave(Long doctorId, LocalDate date) {
        return leaveRepository.hasLeaveBetween(doctorId, date, date);
    }

    @Transactional(readOnly = true)
    public Optional<DoctorSchedule> scheduleOn(Long doctorId, LocalDate date) {
        return scheduleRepository.findByDoctorIdAndDayOfWeek(doctorId, date.getDayOfWeek());
    }

    /** null when bookable, otherwise why not (ON_LEAVE or NO_HOURS_TODAY). */
    @Transactional(readOnly = true)
    public String unavailableReason(Doctor doctor, LocalDate date) {
        if (isOnLeave(doctor.getId(), date)) {
            return ON_LEAVE;
        }
        if (scheduleOn(doctor.getId(), date).isEmpty()) {
            return NO_HOURS_TODAY;
        }
        return null;
    }

    public String unavailableMessage(LocalDate date) {
        return date.equals(today()) ? "Doctor not available today" : "Doctor not available on " + date;
    }
}
