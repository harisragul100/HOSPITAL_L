package com.example.His_backend.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import com.example.His_backend.user.Role;

/**
 * role is optional and normally NOT sent: the account's own role (patient / doctor / admin) is returned
 * in the response and the frontend opens the matching dashboard. If a role is sent and does not match
 * the account, login is refused with WRONG_PORTAL.
 */
public record LoginRequest(
        @NotBlank(message = "email is required") @Email(message = "email is not valid") String email,
        @NotBlank(message = "password is required") String password,
        Role role) {
}
