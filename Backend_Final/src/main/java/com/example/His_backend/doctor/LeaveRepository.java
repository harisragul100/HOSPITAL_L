package com.example.His_backend.doctor;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LeaveRepository extends JpaRepository<LeaveRecord, Long> {

    List<LeaveRecord> findByDoctorIdOrderByFromDateDesc(Long doctorId);

    Optional<LeaveRecord> findByIdAndDoctorId(Long id, Long doctorId);

    /** Leaves covering the given date (from <= date <= to). */
    @Query("select l from LeaveRecord l where l.doctor.id = :doctorId and l.fromDate <= :date and l.toDate >= :date order by l.toDate desc")
    List<LeaveRecord> findActiveOn(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    /** Leaves that overlap the range [from, to]. */
    @Query("select count(l) from LeaveRecord l where l.doctor.id = :doctorId and l.fromDate <= :to and l.toDate >= :from")
    long countBetween(@Param("doctorId") Long doctorId, @Param("from") LocalDate from, @Param("to") LocalDate to);

    default boolean hasLeaveBetween(Long doctorId, LocalDate from, LocalDate to) {
        return countBetween(doctorId, from, to) > 0;
    }
}
