package com.example.His_backend.finance.dto;

import java.time.LocalDate;

import com.example.His_backend.finance.Invoice;
import com.example.His_backend.finance.InvoiceStatus;

public record InvoiceResponse(
        Long id,
        Long appointmentId,
        String patientName,
        String doctorName,
        String description,
        Integer amount,
        LocalDate date,
        InvoiceStatus status) {

    public static InvoiceResponse from(Invoice i) {
        return new InvoiceResponse(i.getId(), i.getAppointmentId(), i.getPatientName(), i.getDoctorName(),
                i.getDescription(), i.getAmount(), i.getInvoiceDate(), i.getStatus());
    }
}
