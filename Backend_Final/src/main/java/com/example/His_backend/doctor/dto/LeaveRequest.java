package com.example.His_backend.doctor.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LeaveRequest(
        @NotNull(message = "fromDate is required (YYYY-MM-DD)") LocalDate fromDate,
        @NotNull(message = "toDate is required (YYYY-MM-DD)") LocalDate toDate,
        @Size(max = 300, message = "reason must be at most 300 characters") String reason) {
}
