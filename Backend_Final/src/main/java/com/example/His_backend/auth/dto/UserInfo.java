package com.example.His_backend.auth.dto;

import com.example.His_backend.user.Role;

/** profileId = patientId for patients, doctorId for doctors, staff profile id for admins. */
public record UserInfo(
        Long id,
        String name,
        String email,
        Role role,
        String staffType,
        Long profileId) {
}
