package com.example.His_backend.doctor.dto;

/** What the public home page may show about a doctor: no email, no fee, no ids. */
public record PublicDoctorResponse(
        String name,
        String specialization,
        String qualification,
        Integer experience,
        boolean availableToday) {
}
