package com.example.His_backend.doctor.dto;

import java.time.LocalDate;

import com.example.His_backend.doctor.LeaveRecord;

/** cancelledAppointments is only filled when leave is first applied (booked slots in that range are cancelled). */
public record LeaveResponse(Long id, LocalDate fromDate, LocalDate toDate, String reason, int cancelledAppointments) {

    public static LeaveResponse from(LeaveRecord l, int cancelledAppointments) {
        return new LeaveResponse(l.getId(), l.getFromDate(), l.getToDate(), l.getReason(), cancelledAppointments);
    }
}
