package com.example.His_backend.prescription.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import com.example.His_backend.patient.Patient;
import com.example.His_backend.prescription.Prescription;

public record PrescriptionResponse(
        Long id,
        Long appointmentId,
        LocalDate appointmentDate,
        Long doctorId,
        String doctorName,
        String specialization,
        Long patientId,
        String patientName,
        String patientPhone,
        Integer patientAge,
        String patientGender,
        String patientEmail,
        String patientAddress,
        String diagnosis,
        String notes,
        Instant createdAt,
        List<PrescriptionItemResponse> items) {

    /** Call inside a transaction (touches lazy data). */
    public static PrescriptionResponse from(Prescription p) {
        Patient pt = p.getPatient();
        return new PrescriptionResponse(
                p.getId(),
                p.getAppointment().getId(),
                p.getAppointment().getAppointmentDate(),
                p.getDoctor().getId(),
                p.getDoctor().getUser().getName(),
                p.getDoctor().getSpecialization(),
                pt.getId(),
                pt.getUser().getName(),
                pt.getPhone(),
                pt.getAge(),
                pt.getGender(),
                pt.getUser().getEmail(),
                pt.getAddress(),
                p.getDiagnosis(),
                p.getNotes(),
                p.getCreatedAt(),
                p.getItems().stream().map(PrescriptionItemResponse::from).toList());
    }
}
