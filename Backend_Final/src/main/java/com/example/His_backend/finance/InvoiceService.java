package com.example.His_backend.finance;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.His_backend.appointment.Appointment;
import com.example.His_backend.common.ApiException;
import com.example.His_backend.finance.dto.InvoiceResponse;

@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;

    public InvoiceService(InvoiceRepository invoiceRepository) {
        this.invoiceRepository = invoiceRepository;
    }

    /**
     * Creates the consultation bill (doctor's fee) for a consulted appointment.
     * Safe to call twice: an appointment never gets a second invoice.
     * Call inside a transaction (touches lazy doctor / patient data).
     */
    @Transactional
    public void createForAppointment(Appointment a) {
        if (invoiceRepository.existsByAppointmentId(a.getId())) {
            return;
        }
        Invoice invoice = new Invoice();
        invoice.setAppointmentId(a.getId());
        invoice.setPatientName(a.getPatient().getUser().getName());
        invoice.setDoctorName(a.getDoctor().getUser().getName());
        invoice.setDescription("Consultation");
        invoice.setAmount(a.getDoctor().getFee() != null ? a.getDoctor().getFee() : 500);
        invoice.setInvoiceDate(a.getAppointmentDate());
        invoice.setStatus(InvoiceStatus.PENDING);
        invoiceRepository.save(invoice);
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> list() {
        return invoiceRepository.findAllByOrderByIdDesc().stream().map(InvoiceResponse::from).toList();
    }

    @Transactional
    public InvoiceResponse markPaid(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("INVOICE_NOT_FOUND", "Invoice not found"));
        invoice.setStatus(InvoiceStatus.PAID);
        return InvoiceResponse.from(invoice);
    }
}
