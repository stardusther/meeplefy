import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Grid, Typography, Button } from '@mui/material';
import GameCard from "./GameCard.jsx";
import SearchBar from '../../common/SearchBar.jsx';
import StateFilter from '../../common/StateFilter.jsx';
import api from "../../axiosConfig.js";
import { useAuth } from "../../common/AuthContext.jsx";
import { useSnackbar } from 'notistack';

const GameLibrary = () => {
  const { libraryId } = useParams(); // Captura el ID desde la URL
  const [library, setLibrary] = useState(null); // Librería específica
  const [filteredGames, setFilteredGames] = useState([]); // Juegos filtrados
  const [searchText, setSearchText] = useState(''); // Texto de búsqueda
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState(""); // Estado seleccionado para filtrar
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuth();

  useEffect(() => {
    const fetchLibrary = async () => {
      try {
        const response = await api.get(`/library/${libraryId}/`, {
          params: { status: selectedState || undefined }, // Enviar solo si hay filtro
        });
        setLibrary(response.data);
        setFilteredGames(response.data.boardgames_data);
        enqueueSnackbar('Library loaded successfully!', { variant: 'success' });
      } catch (err) {
        enqueueSnackbar('Failed to load library. Please try again.', { variant: 'error' });
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (libraryId) {
      fetchLibrary();
    }
  }, [libraryId, selectedState, enqueueSnackbar]);

  const handleStateChange = (e) => {
    const value = e.target.value;
    setSelectedState(value); // Actualiza el filtro
  };

  if (loading) {
    return <Typography variant="h6">Cargando biblioteca...</Typography>;
  }

  return (
    <Box sx={{ p: 4 }}>
      <SearchBar placeholder="Buscar juegos en la biblioteca..." onSearch={setSearchText} />

      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          {library.title}
        </Typography>

        <Box display="flex" gap={2}>
          <StateFilter
            value={selectedState}
            onChange={handleStateChange}
            options={[
              { label: "Todos", value: "" },
              { label: "Owned", value: "owned" },
              { label: "Wishlist", value: "wishlist" },
              { label: "Played", value: "played" },
            ]}
          />
          <Button variant="contained" color="primary" onClick={() => {}}>
            Añadir Juego
          </Button>
        </Box>
      </Box>

      {filteredGames.length === 0 ? (
        <Typography variant="body1">No hay juegos disponibles en esta biblioteca.</Typography>
      ) : (
        <Grid container spacing={2}>
          {filteredGames.map((game) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={game.id}>
              <GameCard
                game={game.boardgame_data}
                status={game.status}
                notes={game.notes}
                height={300}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default GameLibrary;
