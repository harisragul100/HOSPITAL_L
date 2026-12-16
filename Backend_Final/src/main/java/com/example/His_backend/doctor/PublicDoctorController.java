package com.example.His_backend.doctor;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.His_backend.doctor.dto.PublicDoctorResponse;

/** Open to everyone (no login): lets the hospital home page list its doctors. */
@RestController
@RequestMapping("/api/public")
public class PublicDoctorController {

    private final DoctorService doctorService;

    public PublicDoctorController(DoctorService doctorService) {
        this.doctorService = doctorService;
    }

    @GetMapping("/doctors")
    public List<PublicDoctorResponse> doctors() {
        return doctorService.listForPatients(null).stream()
                .map(d -> new PublicDoctorResponse(d.name(), d.specialization(), d.qualification(),
                        d.experience(), d.bookableToday()))
                .toList();
    }
}
