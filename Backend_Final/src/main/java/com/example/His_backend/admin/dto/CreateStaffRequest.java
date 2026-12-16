package com.example.His_backend.admin.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.example.His_backend.admin.StaffType;

/** Only FINANCE or PHARMACY staff can be created here (MANAGER accounts are not created through the API). */
public record CreateStaffRequest(
        @NotBlank(message = "name is required") @Size(max = 100) String name,
        @NotBlank(message = "email is required") @Email(message = "email is not valid") @Size(max = 150) String email,
        @NotBlank(message = "password is required")
        @Size(min = 8, max = 72, message = "password must be 8 to 72 characters") String password,
        @NotNull(message = "staffType is required (FINANCE or PHARMACY)") StaffType staffType) {
}
