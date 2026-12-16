package com.example.His_backend.finance;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.His_backend.finance.dto.InvoiceResponse;

/** Finance desk: administrators and FINANCE staff only. */
@RestController
@RequestMapping("/api/admin/finance")
@PreAuthorize("hasAnyAuthority('STAFF_MANAGER', 'STAFF_FINANCE')")
public class FinanceController {

    private final InvoiceService invoiceService;

    public FinanceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @GetMapping("/invoices")
    public List<InvoiceResponse> invoices() {
        return invoiceService.list();
    }

    @PatchMapping("/invoices/{id}/paid")
    public InvoiceResponse markPaid(@PathVariable Long id) {
        return invoiceService.markPaid(id);
    }
}
