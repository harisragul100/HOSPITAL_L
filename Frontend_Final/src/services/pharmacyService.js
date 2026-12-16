import api from "./api";
import { mapMedicine } from "./mappers";

const pharmacyService = {
  async getMedicines() {
    const { data } = await api.get("/admin/pharmacy/medicines");
    return data.map(mapMedicine);
  },

  async updateStock(id, delta) {
    await api.patch(`/admin/pharmacy/medicines/${id}/stock`, { delta });
  },

  async add(m) {
    await api.post("/admin/pharmacy/medicines", {
      name: m.name,
      category: m.category,
      stock: Number(m.stock),
      price: Number(m.price),
      expiry: m.expiry,
    });
  },
};

export default pharmacyService;
