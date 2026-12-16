package com.example.His_backend.admin.dto;

import jakarta.validation.constraints.NotNull;

import com.example.His_backend.admin.DoctorPresence;

public record AttendanceRequest(@NotNull(message = "status is required (PRESENT or ON_LEAVE)") DoctorPresence status) {
}
