package com.example.His_backend.appointment.dto;

import java.time.LocalTime;

public record SlotDto(LocalTime startTime, LocalTime endTime, boolean available) {
}
