package com.example.His_backend.prescription.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Only the medicine name is required; the rest is free text such as "500 mg", "Twice a day", "5 days". */
public record PrescriptionItemRequest(
        @NotBlank(message = "medicineName is required") @Size(max = 150) String medicineName,
        @Size(max = 100) String dosage,
        @Size(max = 100) String frequency,
        @Size(max = 100) String duration,
        @Size(max = 500) String instructions) {
}
