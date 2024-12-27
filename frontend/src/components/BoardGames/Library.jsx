import { useEffect, useState } from 'react';
import { Box, Typography, Grid } from '@mui/material';
import GameCard from "./GameCard.jsx";
import SearchBar from '../../common/SearchBar.jsx';
import api from "../../axiosConfig.js";
import { useAuth } from "../../common/AuthContext.jsx";

const GameLibrary = () => {
  const [userLibraries, setUserLibraries] = useState([]); // Todas las bibliotecas del usuario
  const [filteredGames, setFilteredGames] = useState([]); // Juegos filtrados
  const [searchText, setSearchText] = useState(''); // Texto de búsqueda
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    // Llamada al backend
    const fetchUserLibraries = async () => {
      try {
        const response = await api.get('/library/', {
          params: { user: user.id },
        });
        setUserLibraries(response.data.results);
        setFilteredGames(response.data.results); // Inicializamos con todos los juegos
      } catch (err) {
        setError('Error fetching user libraries');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserLibraries();
  }, [user.id]);

  useEffect(() => {
    // Filtrar los juegos según el texto de búsqueda
    if (searchText === '') {
      setFilteredGames(userLibraries);
    } else {
      const filtered = userLibraries.map((library) => ({
        ...library,
        boardgames_data: library.boardgames_data.filter((game) =>
          game.name.toLowerCase().includes(searchText.toLowerCase())
        ),
      }));
      setFilteredGames(filtered);
    }
  }, [searchText, userLibraries]);

  if (loading) {
    return <Typography variant="h6">Loading libraries...</Typography>;
  }

  if (error) {
    return <Typography variant="h6" color="error">{error}</Typography>;
  }

  return (
    <Box sx={{ p: 4 }}>
      {/* Barra de Búsqueda */}
      <SearchBar
        placeholder="Buscar juegos en la biblioteca..."
        onSearch={setSearchText}
      />

      {filteredGames.length === 0 && (
        <Typography variant="body1">No hay bibliotecas disponibles.</Typography>
      )}

      {filteredGames.map((library) => (
        <Box key={library.id} sx={{ mb: 6 }}>
          {/* Nombre de la biblioteca */}
          <Typography variant="h4" gutterBottom>
            {library.name}
          </Typography>

          {/* Grid de juegos en la biblioteca */}
          <Grid container spacing={2}>
            {library.boardgames_data.map((game) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={game.id}>
                <GameCard game={game} height={300} />
              </Grid>
            ))}
          </Grid>
        </Box>
      ))}
    </Box>
  );
};

export default GameLibrary;
