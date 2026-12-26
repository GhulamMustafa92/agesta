import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { authDataContext } from "./authContext";

export const shopDataContext = createContext();

export default function ShopContext({ children }) {
  const [product, setProduct] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const authContextData = useContext(authDataContext);
  const serverUrl = authContextData?.serverUrl;

  const currency = "PKR";
  const deliveryFee = 40;

  const getProducts = async () => {
    if (!serverUrl) return;
    setLoading(true);
    setError("");
    try {
      const result = await axios.get(serverUrl + "/api/product/list");
      const data = result.data.products || result.data;
      setProduct(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log(err);
      setError(
        err.response?.data?.message || err.message || "Failed to load products",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (serverUrl) {
      getProducts();
    } else {
      setLoading(false);
    }
  }, [serverUrl]);

  const value = {
    product,
    setProduct,
    getProducts,
    loading,
    error,
    currency,
    deliveryFee,
  };

  return (
    <shopDataContext.Provider value={value}>
      {children}
    </shopDataContext.Provider>
  );
}