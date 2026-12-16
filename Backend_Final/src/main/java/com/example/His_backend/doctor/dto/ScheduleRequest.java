package com.example.His_backend.doctor.dto;

import java.time.DayOfWeek;
import java.time.LocalTime;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ScheduleRequest(
        @NotNull(message = "dayOfWeek is required (MONDAY..SUNDAY)") DayOfWeek dayOfWeek,
        @NotNull(message = "startTime is required (HH:mm)") LocalTime startTime,
        @NotNull(message = "endTime is required (HH:mm)") LocalTime endTime,
        @NotNull(message = "slotMinutes is required")
        @Min(value = 5, message = "slotMinutes must be at least 5")
        @Max(value = 120, message = "slotMinutes must be at most 120") Integer slotMinutes) {
}
