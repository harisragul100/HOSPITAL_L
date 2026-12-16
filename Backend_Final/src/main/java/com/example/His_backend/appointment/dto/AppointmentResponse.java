package com.example.His_backend.appointment.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

import com.example.His_backend.appointment.Appointment;
import com.example.His_backend.appointment.AppointmentStatus;
import com.example.His_backend.doctor.Doctor;
import com.example.His_backend.patient.Patient;

public record AppointmentResponse(
        Long id,
        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime,
        AppointmentStatus status,
        String reason,
        String cancelReason,
        Long doctorId,
        String doctorName,
        String specialization,
        Long patientId,
        String patientName,
        String patientPhone,
        Instant createdAt) {

    /** Call inside a transaction (it touches lazy doctor/patient/user data). */
    public static AppointmentResponse from(Appointment a) {
        Doctor d = a.getDoctor();
        Patient p = a.getPatient();
        return new AppointmentResponse(
                a.getId(),
                a.getAppointmentDate(),
                a.getStartTime(),
                a.getEndTime(),
                a.getStatus(),
                a.getReason(),
                a.getCancelReason(),
                d.getId(),
                d.getUser().getName(),
                d.getSpecialization(),
                p.getId(),
                p.getUser().getName(),
                p.getPhone(),
                a.getCreatedAt());
    }
}
