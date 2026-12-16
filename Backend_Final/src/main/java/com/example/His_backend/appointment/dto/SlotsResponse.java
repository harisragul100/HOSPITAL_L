package com.example.His_backend.appointment.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * available=false with a message such as "Doctor not available today" when the doctor is on leave,
 * has no working hours that day, or everything is already booked.
 */
public record SlotsResponse(
        Long doctorId,
        String doctorName,
        LocalDate date,
        boolean available,
        String message,
        List<SlotDto> slots) {
}
