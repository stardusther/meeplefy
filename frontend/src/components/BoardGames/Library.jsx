import { useEffect, useState } from 'react';
import { Box, Typography, Grid } from '@mui/material';
import GameCard from "./GameCard.jsx";
import SearchBar from '../../common/SearchBar.jsx';
import api from "../../axiosConfig.js";
import { useAuth } from "../../common/AuthContext.jsx";

const GameLibrary = () => {
  const [userLibraries, setUserLibraries] = useState([]); // Todas las bibliotecas del usuario
  const [filteredLibraries, setFilteredLibraries] = useState([]); // Bibliotecas filtradas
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
        setFilteredLibraries(response.data.results); // Inicializamos con todos los juegos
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
    // Filtrar juegos según el texto de búsqueda
    if (searchText === '') {
      setFilteredLibraries(userLibraries);
    } else {
      const filtered = userLibraries.map((library) => ({
        ...library,
        boardgames_data: library.boardgames_data.filter((libraryGame) =>
          libraryGame.boardgame_data.name.toLowerCase().includes(searchText.toLowerCase())
        ),
      })).filter((library) => library.boardgames_data.length > 0); // Eliminar bibliotecas vacías tras el filtro
      setFilteredLibraries(filtered);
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

      {filteredLibraries.length === 0 && (
        <Typography variant="body1">No hay bibliotecas disponibles.</Typography>
      )}

      {filteredLibraries.map((library) => (
        <Box key={library.id} sx={{ mb: 6 }}>
          {/* Nombre de la biblioteca */}
          <Typography variant="h4" gutterBottom>
            {library.title}
          </Typography>

          {/* Grid de juegos en la biblioteca */}
          <Grid container spacing={2}>
            {library.boardgames_data.map((libraryGame) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={libraryGame.id}>
                <GameCard
                  game={libraryGame.boardgame_data} // Detalles del juego
                  status={libraryGame.status} // Estado del juego
                  notes={libraryGame.notes} // Notas del juego
                  height={300}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      ))}
    </Box>
  );
};

export default GameLibrary;
