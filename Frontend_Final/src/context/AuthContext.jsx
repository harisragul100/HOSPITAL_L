import { createContext, useEffect, useState } from "react";
import authService from "@/services/authService";

export const AuthContext = createContext(null);

const load = () => {
  try {
    return JSON.parse(localStorage.getItem("his_user"));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(load);

  const persist = (u) => {
    setUser(u);
    if (u) {
      localStorage.setItem("his_user", JSON.stringify(u));
    } else {
      localStorage.removeItem("his_user");
      localStorage.removeItem("his_token");
    }
  };

  // On page load: make sure the saved login token is still valid.
  // (If it expired, the api client signs the user out and sends them to /login.)
  useEffect(() => {
    if (!user) return;
    if (!localStorage.getItem("his_token")) {
      persist(null);
      return;
    }
    authService.me().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => {
    const u = await authService.login(email, password);
    persist(u);
    return u;
  };

  const register = async (form) => {
    const u = await authService.registerPatient(form);
    persist(u);
    return u;
  };

  const updateProfile = async (changes) => {
    const u = await authService.updateProfile(user.id, changes);
    persist(u);
    return u;
  };

  const logout = () => persist(null);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
