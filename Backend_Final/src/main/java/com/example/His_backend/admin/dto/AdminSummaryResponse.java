package com.example.His_backend.admin.dto;

import java.time.LocalDate;

public record AdminSummaryResponse(
        LocalDate date,
        long totalDoctors,
        long doctorsPresent,
        long doctorsOnLeave,
        long totalPatients,
        long appointmentsToday) {
}
