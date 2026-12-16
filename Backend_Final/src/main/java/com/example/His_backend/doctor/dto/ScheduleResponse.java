package com.example.His_backend.doctor.dto;

import java.time.DayOfWeek;
import java.time.LocalTime;

import com.example.His_backend.doctor.DoctorSchedule;

public record ScheduleResponse(DayOfWeek dayOfWeek, LocalTime startTime, LocalTime endTime, int slotMinutes) {

    public static ScheduleResponse from(DoctorSchedule s) {
        return new ScheduleResponse(s.getDayOfWeek(), s.getStartTime(), s.getEndTime(), s.getSlotMinutes());
    }
}
