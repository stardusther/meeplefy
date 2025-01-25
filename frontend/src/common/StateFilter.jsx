import { useState, useEffect } from "react";
import { FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import api from "../axiosConfig.js";

const StateFilter = ({ onFilter }) => {
  const [choices, setChoices] = useState([]); // Opciones de filtro dinámicas
  const [selectedState, setSelectedState] = useState(""); // Estado seleccionado
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cargar las opciones de filtro desde el backend
    const fetchChoices = async () => {
      try {
        const response = await api.get("/boardgame/get_status_choices/"); // Cambia la ruta según tu backend
        setChoices(response.data); // Guarda los choices
      } catch (err) {
        console.error("Error fetching status choices:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChoices();
  }, []);

  const handleChange = (e) => {
    const value = e.target.value;
    setSelectedState(value);
    onFilter(value); // Llama a la función proporcionada para aplicar el filtro
  };

  if (loading) {
    return <span>Cargando...</span>;
  }

  return (
    <FormControl variant="outlined" size="small" fullWidth>
      <InputLabel>Estado</InputLabel>
      <Select value={selectedState} onChange={handleChange} label="Estado">
        <MenuItem value="">
          <em>Todos</em>
        </MenuItem>
        {choices.map((choice) => (
          <MenuItem key={choice.value} value={choice.key}>
            {choice.value}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default StateFilter;
