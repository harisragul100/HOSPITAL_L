package com.example.His_backend.appointment;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Hibernate cannot express a PARTIAL unique index, so it is created here (once, safely repeatable).
 * This is what stops two patients booking the same doctor slot at the same instant:
 * only ONE non-cancelled appointment may exist per doctor + date + start time.
 */
@Component
@Order(1)
public class DatabaseIndexInitializer implements ApplicationRunner {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        execute("CREATE UNIQUE INDEX IF NOT EXISTS uq_appointment_active_slot "
                + "ON appointments (doctor_id, appointment_date, start_time) WHERE status <> 'CANCELLED'");
        execute("CREATE UNIQUE INDEX IF NOT EXISTS uq_doctor_schedule_day "
                + "ON doctor_schedules (doctor_id, day_of_week)");
        execute("CREATE INDEX IF NOT EXISTS idx_appointment_doctor_date "
                + "ON appointments (doctor_id, appointment_date)");
        execute("CREATE INDEX IF NOT EXISTS idx_appointment_patient "
                + "ON appointments (patient_id)");
    }

    private void execute(String sql) {
        entityManager.createNativeQuery(sql).executeUpdate();
    }
}
