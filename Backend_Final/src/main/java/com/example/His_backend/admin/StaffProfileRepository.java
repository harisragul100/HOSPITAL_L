package com.example.His_backend.admin;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StaffProfileRepository extends JpaRepository<StaffProfile, Long> {

    Optional<StaffProfile> findByUserId(Long userId);

    @EntityGraph(attributePaths = "user")
    List<StaffProfile> findAllByOrderByIdAsc();
}
