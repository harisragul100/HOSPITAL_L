import api from "./api";

// Public data for the home page (no login needed)
const publicService = {
  async getDoctors() {
    const { data } = await api.get("/public/doctors");
    return data;
  },
};

export default publicService;
