package com.example.His_backend.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.example.His_backend.pharmacy.Medicine;

public record MedicineResponse(
        Long id,
        String name,
        String category,
        int stock,
        BigDecimal price,
        LocalDate expiry) {

    public static MedicineResponse from(Medicine m) {
        return new MedicineResponse(m.getId(), m.getName(), m.getCategory(), m.getStock(), m.getPrice(), m.getExpiryDate());
    }
}
