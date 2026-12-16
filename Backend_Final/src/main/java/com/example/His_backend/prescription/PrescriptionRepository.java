package com.example.His_backend.prescription;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {

    boolean existsByAppointmentId(Long appointmentId);

    @EntityGraph(attributePaths = {"appointment", "doctor", "doctor.user", "patient", "patient.user", "items"})
    List<Prescription> findByPatientIdOrderByCreatedAtDesc(Long patientId);

    @EntityGraph(attributePaths = {"appointment", "doctor", "doctor.user", "patient", "patient.user", "items"})
    List<Prescription> findByDoctorIdOrderByCreatedAtDesc(Long doctorId);

    @EntityGraph(attributePaths = {"appointment", "doctor", "doctor.user", "patient", "patient.user", "items"})
    Optional<Prescription> findByIdAndPatientId(Long id, Long patientId);

    @EntityGraph(attributePaths = {"appointment", "doctor", "doctor.user", "patient", "patient.user", "items"})
    Optional<Prescription> findByAppointmentIdAndDoctorId(Long appointmentId, Long doctorId);
}
