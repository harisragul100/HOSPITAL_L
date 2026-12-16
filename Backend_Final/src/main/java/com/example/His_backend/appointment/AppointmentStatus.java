package com.example.His_backend.appointment;

public enum AppointmentStatus {
    /** Slot is fixed; patient has not been seen yet. */
    BOOKED,
    /** Doctor has seen the patient. */
    CONSULTED,
    /** Cancelled by patient, doctor leave, or patient did not show up. */
    CANCELLED
}
