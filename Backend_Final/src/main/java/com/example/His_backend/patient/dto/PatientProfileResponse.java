package com.example.His_backend.patient.dto;

public record PatientProfileResponse(
        Long patientId,
        Long userId,
        String name,
        String email,
        String phone,
        Integer age,
        String gender,
        String address) {
}
