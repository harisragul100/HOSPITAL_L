import api from "./api";
import { mapInvoice } from "./mappers";

const financeService = {
  async getInvoices() {
    const { data } = await api.get("/admin/finance/invoices");
    return data.map(mapInvoice);
  },

  // The screen shows "INV-1001"; the backend id is the number after "INV-" minus 1000
  async markPaid(invoiceId) {
    const id = String(invoiceId).startsWith("INV-") ? Number(String(invoiceId).slice(4)) - 1000 : invoiceId;
    await api.patch(`/admin/finance/invoices/${id}/paid`);
  },
};

export default financeService;
