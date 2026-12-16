package com.example.His_backend.prescription.dto;

import com.example.His_backend.prescription.PrescriptionItem;

public record PrescriptionItemResponse(
        Long id,
        String medicineName,
        String dosage,
        String frequency,
        String duration,
        String instructions) {

    public static PrescriptionItemResponse from(PrescriptionItem i) {
        return new PrescriptionItemResponse(i.getId(), i.getMedicineName(), i.getDosage(),
                i.getFrequency(), i.getDuration(), i.getInstructions());
    }
}
