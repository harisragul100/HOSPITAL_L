package com.example.His_backend.patient.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Profile fields a patient can change. Email cannot be changed. */
public record UpdatePatientRequest(
        @NotBlank(message = "name is required") @Size(max = 100) String name,
        @Pattern(regexp = "^([0-9+()\\- ]{7,20})?$", message = "phone number is not valid") String phone,
        @Min(value = 0, message = "age cannot be negative") @Max(value = 120, message = "age is not valid") Integer age,
        @Size(max = 20) String gender,
        @Size(max = 300) String address) {
}
