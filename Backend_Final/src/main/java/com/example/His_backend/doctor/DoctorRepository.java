package com.example.His_backend.doctor;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    Optional<Doctor> findByUserId(Long userId);

    @Query("select d from Doctor d join fetch d.user u where u.active = true order by u.name")
    List<Doctor> findAllActive();
}
