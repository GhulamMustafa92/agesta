import React, { createContext, useCallback, useEffect, useState } from "react";
import axios from "axios";

export const authDataContext = createContext(null);

function AuthContext({ children }) {
  const serverUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const { data } = await axios.get(`${serverUrl}/api/auth/me`, {
        withCredentials: true,
      });
      setCurrentUser(data.user || null);
      return data.user || null;
    } catch {
      setCurrentUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [serverUrl]);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const value = {
    serverUrl,
    currentUser,
    authLoading,
    refreshAuth,
  };

  return (
    <authDataContext.Provider value={value}>
      {children}
    </authDataContext.Provider>
  );
}

export default AuthContext;
