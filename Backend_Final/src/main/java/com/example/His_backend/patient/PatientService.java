package com.example.His_backend.patient;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.His_backend.common.ApiException;
import com.example.His_backend.patient.dto.PatientProfileResponse;
import com.example.His_backend.patient.dto.UpdatePatientRequest;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    /** Finds the patient profile of the logged-in user (and makes sure the account is still active). */
    @Transactional(readOnly = true)
    public Patient requirePatient(Long userId) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> ApiException.forbidden("NOT_A_PATIENT", "Patient profile not found"));
        if (!patient.getUser().isActive()) {
            throw ApiException.forbidden("ACCOUNT_DISABLED", "Your account has been disabled");
        }
        return patient;
    }

    @Transactional(readOnly = true)
    public PatientProfileResponse getProfile(Long userId) {
        return toResponse(requirePatient(userId));
    }

    @Transactional
    public PatientProfileResponse updateProfile(Long userId, UpdatePatientRequest req) {
        Patient p = requirePatient(userId);
        p.getUser().setName(req.name().trim());
        p.setPhone(req.phone());
        p.setAge(req.age());
        p.setGender(req.gender());
        p.setAddress(req.address());
        return toResponse(p);
    }

    private PatientProfileResponse toResponse(Patient p) {
        return new PatientProfileResponse(p.getId(), p.getUser().getId(), p.getUser().getName(),
                p.getUser().getEmail(), p.getPhone(), p.getAge(), p.getGender(), p.getAddress());
    }
}
