package com.example.His_backend.pharmacy;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.example.His_backend.pharmacy.dto.MedicineRequest;
import com.example.His_backend.pharmacy.dto.MedicineResponse;
import com.example.His_backend.pharmacy.dto.StockAdjustRequest;

/** Pharmacy desk: administrators and PHARMACY staff only. */
@RestController
@RequestMapping("/api/admin/pharmacy")
@PreAuthorize("hasAnyAuthority('STAFF_MANAGER', 'STAFF_PHARMACY')")
public class PharmacyController {

    private final PharmacyService pharmacyService;

    public PharmacyController(PharmacyService pharmacyService) {
        this.pharmacyService = pharmacyService;
    }

    @GetMapping("/medicines")
    public List<MedicineResponse> medicines() {
        return pharmacyService.list();
    }

    @PostMapping("/medicines")
    public ResponseEntity<MedicineResponse> add(@Valid @RequestBody MedicineRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pharmacyService.add(request));
    }

    @PatchMapping("/medicines/{id}/stock")
    public MedicineResponse adjustStock(@PathVariable Long id, @Valid @RequestBody StockAdjustRequest request) {
        return pharmacyService.adjustStock(id, request.delta());
    }
}
