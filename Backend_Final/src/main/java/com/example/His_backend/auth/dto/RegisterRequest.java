package com.example.His_backend.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Public sign-up. It always creates a PATIENT account. */
public record RegisterRequest(
        @NotBlank(message = "name is required") @Size(max = 100) String name,
        @NotBlank(message = "email is required") @Email(message = "email is not valid") @Size(max = 150) String email,
        @NotBlank(message = "password is required")
        @Size(min = 8, max = 72, message = "password must be 8 to 72 characters") String password,
        @NotBlank(message = "phone is required")
        @Pattern(regexp = "^[0-9+()\\- ]{7,20}$", message = "phone number is not valid") String phone,
        @NotNull(message = "age is required") @Min(value = 0, message = "age cannot be negative")
        @Max(value = 120, message = "age is not valid") Integer age,
        @Size(max = 20) String gender,
        @Size(max = 300) String address) {
}
