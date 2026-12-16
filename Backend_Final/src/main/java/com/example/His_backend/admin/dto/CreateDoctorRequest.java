package com.example.His_backend.admin.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.example.His_backend.doctor.dto.ScheduleRequest;

/** schedule is optional; when empty the doctor gets the default Monday-Saturday 09:00-13:00, 30 minute slots. */
public record CreateDoctorRequest(
        @NotBlank(message = "name is required") @Size(max = 100) String name,
        @NotBlank(message = "email is required") @Email(message = "email is not valid") @Size(max = 150) String email,
        @NotBlank(message = "password is required")
        @Size(min = 8, max = 72, message = "password must be 8 to 72 characters") String password,
        @NotBlank(message = "specialization is required") @Size(max = 100) String specialization,
        @Size(max = 150) String qualification,
        @NotNull(message = "fee is required") @Min(value = 0, message = "fee cannot be negative")
        @Max(value = 1000000, message = "fee is too large") Integer fee,
        @NotNull(message = "experience is required") @Min(value = 0, message = "experience cannot be negative")
        @Max(value = 80, message = "experience is not valid") Integer experience,
        @Valid List<ScheduleRequest> schedule) {
}
