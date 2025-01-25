import { useState, useEffect } from "react";
import api from "../axiosConfig.js";

export const useStatusChoices = () => {
  const [choices, setChoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChoices = async () => {
      try {
        const response = await api.get("/boardgame/get_status_choices/");
        setChoices(response.data); // Guarda las opciones devueltas por el backend
      } catch (err) {
        console.error("Error fetching status choices:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChoices();
  }, []);

  return { choices, loading };
};
