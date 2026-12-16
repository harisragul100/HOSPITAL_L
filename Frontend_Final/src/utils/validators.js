export const isEmail = (v = "") => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isPhone = (v = "") => /^[0-9]{10}$/.test(v);
export const minLength = (v = "", n = 8) => v.length >= n;
export const required = (v) => v !== undefined && v !== null && String(v).trim() !== "";
