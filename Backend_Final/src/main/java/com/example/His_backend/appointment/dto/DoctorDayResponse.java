package com.example.His_backend.appointment.dto;

import java.time.LocalDate;
import java.util.List;

/** What the doctor sees for one day: every appointment with timings and its status, plus counts. */
public record DoctorDayResponse(
        LocalDate date,
        long total,
        long booked,
        long consulted,
        long cancelled,
        List<AppointmentResponse> appointments) {
}
