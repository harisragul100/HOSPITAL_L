package com.example.His_backend.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MedicineRequest(
        @NotBlank(message = "name is required") @Size(max = 150) String name,
        @NotBlank(message = "category is required") @Size(max = 100) String category,
        @NotNull(message = "stock is required") @Min(value = 0, message = "stock cannot be negative") Integer stock,
        @NotNull(message = "price is required") @DecimalMin(value = "0.0", message = "price cannot be negative") BigDecimal price,
        @NotNull(message = "expiry date is required (YYYY-MM-DD)") LocalDate expiry) {
}
