package com.example.His_backend.prescription.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

public record PrescriptionRequest(
        @NotBlank(message = "diagnosis is required") @Size(max = 1000, message = "diagnosis must be at most 1000 characters") String diagnosis,
        @Size(max = 2000, message = "notes must be at most 2000 characters") String notes,
        @NotEmpty(message = "add at least one medicine") @Valid List<PrescriptionItemRequest> items) {
}
