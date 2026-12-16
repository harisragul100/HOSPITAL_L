package com.example.His_backend.appointment;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Safety net: a BOOKED appointment nobody marked, whose slot ended more than the grace period ago,
 * is cancelled as a no-show. (Doctors can also mark no-shows themselves straight away.)
 */
@Component
public class NoShowScheduler {

    private static final Logger log = LoggerFactory.getLogger(NoShowScheduler.class);

    private final AppointmentRepository appointmentRepository;
    private final Clock clock;
    private final boolean enabled;
    private final long graceMinutes;

    public NoShowScheduler(AppointmentRepository appointmentRepository,
                           Clock clock,
                           @Value("${app.appointments.auto-cancel-enabled:true}") boolean enabled,
                           @Value("${app.appointments.no-show-grace-minutes:60}") long graceMinutes) {
        this.appointmentRepository = appointmentRepository;
        this.clock = clock;
        this.enabled = enabled;
        this.graceMinutes = graceMinutes;
    }

    @Scheduled(initialDelay = 60000, fixedDelayString = "${app.appointments.auto-cancel-interval-ms:600000}")
    @Transactional
    public void cancelMissedAppointments() {
        if (!enabled) {
            return;
        }
        LocalDateTime cutoff = LocalDateTime.now(clock).minusMinutes(graceMinutes);
        List<Appointment> overdue = appointmentRepository.findOverdue(
                AppointmentStatus.BOOKED, cutoff.toLocalDate(), cutoff.toLocalTime());
        for (Appointment a : overdue) {
            a.setStatus(AppointmentStatus.CANCELLED);
            a.setCancelReason("Patient did not show up");
        }
        if (!overdue.isEmpty()) {
            log.info("Auto-cancelled {} missed appointment(s)", overdue.size());
        }
    }
}
