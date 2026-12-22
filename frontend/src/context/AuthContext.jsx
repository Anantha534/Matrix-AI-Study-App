import { createContext, useCallback, useContext, useEffect, useState } from "react";
import API from "../services/api";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.id && parsed.email) {
      return parsed;
    }
    return null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback((data) => {
    if (!data?.token || !data?.id) return;
    const nextUser = {
      id: data.id,
      name: data.name,
      email: data.email,
    };
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(nextUser));
    setToken(data.token);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  // Restore and validate persisted session on app load
  useEffect(() => {
    let active = true;
    const storedToken = localStorage.getItem("token");
    const storedUser = readStoredUser();

    if (!storedToken) {
      clearSession();
      setReady(true);
      return undefined;
    }

    setToken(storedToken);
    if (storedUser) {
      setUser(storedUser);
    }

    API.get("/auth/me", {
      headers: { Authorization: `Bearer ${storedToken}` },
    })
      .then((response) => {
        if (!active) return;
        const freshUser = {
          id: response.data.id,
          name: response.data.name,
          email: response.data.email,
        };
        localStorage.setItem("user", JSON.stringify(freshUser));
        setUser(freshUser);
      })
      .catch((error) => {
        if (!active) return;
        // Clear session only when server explicitly rejects the token
        if (error.response?.status === 401) {
          clearSession();
        }
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, [clearSession]);

  // Keep React state in sync if any API call receives 401
  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [clearSession]);

  // Keep multiple browser tabs synchronized on login/logout
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === "token" && !event.newValue) {
        setToken(null);
        setUser(null);
      } else if (event.key === "token" && event.newValue) {
        setToken(event.newValue);
        setUser(readStoredUser());
      } else if (event.key === "user" && event.newValue) {
        setUser(readStoredUser());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        ready,
        isLoggedIn: Boolean(token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
