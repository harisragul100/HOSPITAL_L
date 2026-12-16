package com.example.His_backend.appointment;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.His_backend.appointment.dto.SlotDto;
import com.example.His_backend.appointment.dto.SlotsResponse;
import com.example.His_backend.common.ApiException;
import com.example.His_backend.doctor.AvailabilityService;
import com.example.His_backend.doctor.Doctor;
import com.example.His_backend.doctor.DoctorRepository;
import com.example.His_backend.doctor.DoctorSchedule;

/** Works out which time slots a doctor offers on a date and which are still free. */
@Service
public class SlotService {

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final AvailabilityService availabilityService;
    private final Clock clock;
    private final int maxAdvanceDays;

    public SlotService(DoctorRepository doctorRepository,
                       AppointmentRepository appointmentRepository,
                       AvailabilityService availabilityService,
                       Clock clock,
                       @Value("${app.booking.max-advance-days:30}") int maxAdvanceDays) {
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.availabilityService = availabilityService;
        this.clock = clock;
        this.maxAdvanceDays = maxAdvanceDays;
    }

    @Transactional(readOnly = true)
    public Doctor findActiveDoctor(Long doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> ApiException.notFound("DOCTOR_NOT_FOUND", "Doctor not found"));
        if (!doctor.getUser().isActive()) {
            throw ApiException.notFound("DOCTOR_NOT_FOUND", "Doctor not found");
        }
        return doctor;
    }

    @Transactional(readOnly = true)
    public SlotsResponse getSlots(Long doctorId, LocalDate date) {
        Doctor doctor = findActiveDoctor(doctorId);
        validateDate(date);
        String name = doctor.getUser().getName();

        Optional<DoctorSchedule> schedule = availabilityService.scheduleOn(doctorId, date);
        if (availabilityService.isOnLeave(doctorId, date) || schedule.isEmpty()) {
            return new SlotsResponse(doctorId, name, date, false,
                    availabilityService.unavailableMessage(date), List.of());
        }

        DoctorSchedule s = schedule.get();
        Set<LocalTime> taken = new HashSet<>();
        for (Appointment a : appointmentRepository.findByDoctorIdAndAppointmentDateAndStatusNot(
                doctorId, date, AppointmentStatus.CANCELLED)) {
            taken.add(a.getStartTime());
        }

        LocalDateTime now = LocalDateTime.now(clock);
        boolean isToday = date.equals(now.toLocalDate());

        List<SlotDto> slots = new ArrayList<>();
        for (LocalTime start : SlotCalculator.generateStartTimes(s.getStartTime(), s.getEndTime(), s.getSlotMinutes())) {
            boolean passed = isToday && !start.isAfter(now.toLocalTime());
            boolean free = !passed && !taken.contains(start);
            slots.add(new SlotDto(start, start.plusMinutes(s.getSlotMinutes()), free));
        }

        boolean anyFree = slots.stream().anyMatch(SlotDto::available);
        String message = null;
        if (!anyFree) {
            message = isToday ? "No more slots available today" : "All slots are booked for this day";
        }
        return new SlotsResponse(doctorId, name, date, anyFree, message, slots);
    }

    /**
     * Throws "Doctor not available today" (code DOCTOR_UNAVAILABLE) when the doctor is on leave
     * or does not work that weekday; otherwise returns the working hours for that date.
     */
    @Transactional(readOnly = true)
    public DoctorSchedule requireBookableSchedule(Doctor doctor, LocalDate date) {
        validateDate(date);
        if (availabilityService.isOnLeave(doctor.getId(), date)) {
            throw ApiException.conflict("DOCTOR_UNAVAILABLE", availabilityService.unavailableMessage(date));
        }
        return availabilityService.scheduleOn(doctor.getId(), date)
                .orElseThrow(() -> ApiException.conflict("DOCTOR_UNAVAILABLE",
                        availabilityService.unavailableMessage(date)));
    }

    private void validateDate(LocalDate date) {
        LocalDate today = LocalDate.now(clock);
        if (date.isBefore(today)) {
            throw ApiException.badRequest("PAST_DATE", "You cannot book an appointment in the past");
        }
        if (date.isAfter(today.plusDays(maxAdvanceDays))) {
            throw ApiException.badRequest("TOO_FAR_AHEAD",
                    "Appointments can only be booked up to " + maxAdvanceDays + " days ahead");
        }
    }
}
