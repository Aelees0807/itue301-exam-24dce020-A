import { createContext, useCallback, useContext, useState } from "react";

const STORAGE_KEY = "swiftparcel_auth";

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { customer: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
      role: parsed.role || null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const initial = readStoredAuth();
  const [customer, setCustomer] = useState(initial.customer);
  const [token, setToken] = useState(initial.token);
  const [role, setRole] = useState(initial.role);

  const login = useCallback((customerData, authToken) => {
    const resolvedRole = customerData?.role || "customer";
    setCustomer(customerData);
    setToken(authToken);
    setRole(resolvedRole);
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          customer: customerData,
          token: authToken,
          role: resolvedRole,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const logout = useCallback(() => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
