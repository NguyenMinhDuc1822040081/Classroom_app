import { createContext, useContext, useEffect, useState } from "react";
import api from "./api";
const AuthContext = createContext(null);
const normalizeUser = (user) => user ? { ...user, role: String(user.role || "student").trim().toLowerCase() } : null;
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem("classroom_token");
    if (!token) { setLoading(false); return; }
    api.get("/auth/me")
      .then(response => setUser(normalizeUser(response.data.user)))
      .catch(() => { localStorage.removeItem("classroom_token"); setUser(null); })
      .finally(() => setLoading(false));
  }, []);
  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("classroom_token", data.token);
    const currentUser = normalizeUser(data.user); setUser(currentUser); return currentUser;
  };
  const register = async (form) => {
    const { data } = await api.post("/auth/register", form);
    localStorage.setItem("classroom_token", data.token);
    const currentUser = normalizeUser(data.user); setUser(currentUser); return currentUser;
  };
  const logout = () => { localStorage.removeItem("classroom_token"); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
