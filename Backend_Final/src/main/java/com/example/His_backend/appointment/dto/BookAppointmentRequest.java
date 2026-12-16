package com.example.His_backend.appointment.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record BookAppointmentRequest(
        @NotNull(message = "doctorId is required") Long doctorId,
        @NotNull(message = "date is required (YYYY-MM-DD)") LocalDate date,
        @NotNull(message = "startTime is required (HH:mm)") LocalTime startTime,
        @Size(max = 500, message = "reason must be at most 500 characters") String reason) {
}
