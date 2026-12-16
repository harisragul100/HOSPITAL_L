package com.example.His_backend.doctor.dto;

/**
 * One doctor as the frontend needs to show them (patient list, doctor profile, admin tables).
 *
 * status          PRESENT or ON_LEAVE (attendance, set by leave / admin)
 * workingToday    has consultation hours on today's weekday
 * bookableToday   present (not on leave) AND working today (what patients can actually book)
 * unavailableReason  null, or ON_LEAVE / NO_HOURS_TODAY
 */
public record DoctorInfo(
        Long id,
        Long userId,
        String name,
        String email,
        String specialization,
        String qualification,
        Integer fee,
        Integer experience,
        String status,
        boolean workingToday,
        boolean bookableToday,
        String unavailableReason,
        String message) {
}
