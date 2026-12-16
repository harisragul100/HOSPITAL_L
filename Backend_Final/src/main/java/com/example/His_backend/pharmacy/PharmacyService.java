package com.example.His_backend.pharmacy;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.His_backend.common.ApiException;
import com.example.His_backend.pharmacy.dto.MedicineRequest;
import com.example.His_backend.pharmacy.dto.MedicineResponse;

@Service
public class PharmacyService {

    private final MedicineRepository medicineRepository;

    public PharmacyService(MedicineRepository medicineRepository) {
        this.medicineRepository = medicineRepository;
    }

    @Transactional(readOnly = true)
    public List<MedicineResponse> list() {
        return medicineRepository.findAllByOrderByNameAsc().stream().map(MedicineResponse::from).toList();
    }

    @Transactional
    public MedicineResponse add(MedicineRequest req) {
        Medicine m = new Medicine();
        m.setName(req.name().trim());
        m.setCategory(req.category().trim());
        m.setStock(req.stock());
        m.setPrice(req.price());
        m.setExpiryDate(req.expiry());
        return MedicineResponse.from(medicineRepository.save(m));
    }

    /** Adds delta to the stock; it can never go below zero. */
    @Transactional
    public MedicineResponse adjustStock(Long id, int delta) {
        Medicine m = medicineRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("MEDICINE_NOT_FOUND", "Medicine not found"));
        m.setStock(Math.max(0, m.getStock() + delta));
        return MedicineResponse.from(m);
    }
}
