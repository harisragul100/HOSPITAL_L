package com.example.His_backend.finance;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    boolean existsByAppointmentId(Long appointmentId);

    List<Invoice> findAllByOrderByIdDesc();
}
