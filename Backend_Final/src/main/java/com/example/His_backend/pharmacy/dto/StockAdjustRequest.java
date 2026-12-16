package com.example.His_backend.pharmacy.dto;

import jakarta.validation.constraints.NotNull;

/** delta is added to the stock (use a negative number to remove stock). */
public record StockAdjustRequest(@NotNull(message = "delta is required") Integer delta) {
}
