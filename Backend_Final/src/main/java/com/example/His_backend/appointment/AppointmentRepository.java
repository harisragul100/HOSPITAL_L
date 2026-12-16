package com.example.His_backend.appointment;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    /** Is this doctor slot already taken by a non-cancelled appointment? */
    boolean existsByDoctorIdAndAppointmentDateAndStartTimeAndStatusNot(
            Long doctorId, LocalDate date, LocalTime startTime, AppointmentStatus status);

    /** Used to work out which slots of a day are free. */
    List<Appointment> findByDoctorIdAndAppointmentDateAndStatusNot(
            Long doctorId, LocalDate date, AppointmentStatus status);

    @EntityGraph(attributePaths = {"patient", "patient.user", "doctor", "doctor.user"})
    List<Appointment> findByDoctorIdAndAppointmentDateOrderByStartTime(Long doctorId, LocalDate date);

    @EntityGraph(attributePaths = {"patient", "patient.user", "doctor", "doctor.user"})
    List<Appointment> findByPatientIdOrderByAppointmentDateDescStartTimeDesc(Long patientId);

    @EntityGraph(attributePaths = {"patient", "patient.user", "doctor", "doctor.user"})
    List<Appointment> findByDoctorIdOrderByAppointmentDateDescStartTimeDesc(Long doctorId);

    @EntityGraph(attributePaths = {"patient", "patient.user", "doctor", "doctor.user"})
    List<Appointment> findByAppointmentDateOrderByStartTime(LocalDate date);

    @EntityGraph(attributePaths = {"patient", "patient.user", "doctor", "doctor.user"})
    Optional<Appointment> findByIdAndPatientId(Long id, Long patientId);

    @EntityGraph(attributePaths = {"patient", "patient.user", "doctor", "doctor.user"})
    Optional<Appointment> findByIdAndDoctorId(Long id, Long doctorId);

    List<Appointment> findByDoctorIdAndStatusAndAppointmentDateBetween(
            Long doctorId, AppointmentStatus status, LocalDate from, LocalDate to);

    long countByDoctorIdAndAppointmentDateAndStatusNot(Long doctorId, LocalDate date, AppointmentStatus status);

    long countByAppointmentDateAndStatusNot(LocalDate date, AppointmentStatus status);

    /** BOOKED appointments whose slot ended before the given date/time (used for no-show clean-up). */
    @Query("select a from Appointment a where a.status = :status and (a.appointmentDate < :date or (a.appointmentDate = :date and a.endTime < :time))")
    List<Appointment> findOverdue(@Param("status") AppointmentStatus status,
                                  @Param("date") LocalDate date,
                                  @Param("time") LocalTime time);
}
