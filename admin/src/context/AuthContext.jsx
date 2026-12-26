import React, { createContext, useContext } from "react";

export const authDataContext = createContext();

export default function AuthContext({ children }) {
  const serverUrl = "http://localhost:8000";

  const value = {
    serverUrl,
  };

  return (
    <authDataContext.Provider value={value}>
      {children}
    </authDataContext.Provider>
  );
}

// Custom Hook taake baaki components mein aasaani se use ho sake
export const useDataContext = () => {
  const context = useContext(authDataContext);
  if (!context) {
    throw new Error("useDataContext must be used within an AuthContext Provider");
  }
  return context;
};