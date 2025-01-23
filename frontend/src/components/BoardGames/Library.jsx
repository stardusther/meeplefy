import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Grid, Typography, Button } from '@mui/material';
import GameCard from "./GameCard.jsx";
import SearchBar from '../../common/SearchBar.jsx';
import api from "../../axiosConfig.js";
import { useAuth } from "../../common/AuthContext.jsx";
import { useSnackbar } from 'notistack';

const GameLibrary = () => {
  const { libraryId } = useParams(); // Captura el ID desde la URL
  const [library, setLibrary] = useState(null); // Librería específica
  const [filteredGames, setFilteredGames] = useState([]); // Juegos filtrados
  const [searchText, setSearchText] = useState(''); // Texto de búsqueda
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuth();

  useEffect(() => {
    // Llamada al backend para obtener una librería específica
    const fetchLibrary = async () => {
      try {
        const response = await api.get(`/library/${libraryId}/`);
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
  }, [libraryId, user.id, enqueueSnackbar]);

  useEffect(() => {
    // Filtrar juegos según el texto de búsqueda
    if (!library) return;

    if (searchText === '') {
      setFilteredGames(library.boardgames_data);
    } else {
      const filtered = library.boardgames_data.filter((game) =>
        game.boardgame_data.name.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredGames(filtered);
    }
  }, [searchText, library]);

  const handleAddGame = async () => {
    try {
      const newGame = {
        library: libraryId,
        boardgame: 123, // Reemplaza con el ID del juego que deseas añadir
        status: "owned", // Cambia según sea necesario
        notes: "Añadido manualmente", // Nota opcional
      };

      await api.post('/library_boardgame/', newGame);

      enqueueSnackbar('Game added successfully!', { variant: 'success' });

      // Actualiza la librería tras añadir un juego
      const response = await api.get(`/library/${libraryId}/`);
      setLibrary(response.data);
      setFilteredGames(response.data.boardgames_data);
    } catch (err) {
      enqueueSnackbar('Failed to add game. Please try again.', { variant: 'error' });
      console.error(err);
    }
  };

  if (loading) {
    return <Typography variant="h6">Cargando biblioteca...</Typography>;
  }

  if (!library) {
    return <Typography variant="h6" color="error">Biblioteca no encontrada.</Typography>;
  }

  return (
    <Box sx={{ p: 4 }}>
      {/* Barra de Búsqueda */}
      <SearchBar
        placeholder="Buscar juegos en la biblioteca..."
        onSearch={setSearchText}
      />

      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          {library.title}
        </Typography>

        <Button
          variant="contained"
          color="primary"
          onClick={handleAddGame}
        >
          Añadir Juego
        </Button>
      </Box>

      {filteredGames.length === 0 ? (
        <Typography variant="body1">No hay juegos disponibles en esta biblioteca.</Typography>
      ) : (
        <Grid container spacing={2}>
          {filteredGames.map((game) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={game.id}>
              <GameCard
                game={game.boardgame_data} // Detalles del juego
                status={game.status} // Estado del juego
                notes={game.notes} // Notas del juego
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
