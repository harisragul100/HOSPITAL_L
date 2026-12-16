package com.example.His_backend.admin.dto;

import java.time.LocalDate;

import com.example.His_backend.admin.DoctorPresence;

/** One row of the admin "doctors today" board. */
public record DoctorStatusResponse(
        Long doctorId,
        String name,
        String specialization,
        DoctorPresence status,
        boolean workingToday,
        LocalDate leaveFrom,
        LocalDate leaveTo,
        String leaveReason,
        long appointmentsToday) {
}
