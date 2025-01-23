import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Grid, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, List, ListItem, ListItemText, Checkbox } from '@mui/material';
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

  const [dialogOpen, setDialogOpen] = useState(false); // Estado del diálogo
  const [searchResults, setSearchResults] = useState([]); // Resultados de la búsqueda
  const [selectedGames, setSelectedGames] = useState([]); // Juegos seleccionados para añadir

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

  const handleOpenDialog = () => {
    setDialogOpen(true);
    setSearchResults([]);
    setSelectedGames([]);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleSearchGames = async (searchQuery) => {
    try {
      const response = await api.get('/boardgame/', { params: { search: searchQuery } });
      setSearchResults(response.data.results);
    } catch (err) {
      enqueueSnackbar('Failed to search games. Please try again.', { variant: 'error' });
      console.error(err);
    }
  };

  const handleSelectGame = (gameId) => {
    setSelectedGames((prevSelected) =>
      prevSelected.includes(gameId)
        ? prevSelected.filter((id) => id !== gameId)
        : [...prevSelected, gameId]
    );
  };

  const handleAddGames = async () => {
    try {
      for (const gameId of selectedGames) {
        await api.post('/library_boardgame/', {
          library: libraryId,
          boardgame: gameId,
          status: "owned",
        });
      }

      enqueueSnackbar('Games added successfully!', { variant: 'success' });

      // Actualiza la librería tras añadir juegos
      const response = await api.get(`/library/${libraryId}/`);
      setLibrary(response.data);
      setFilteredGames(response.data.boardgames_data);
    } catch (err) {
      enqueueSnackbar('Failed to add games. Please try again.', { variant: 'error' });
      console.error(err);
    } finally {
      handleCloseDialog();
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
          onClick={handleOpenDialog}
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

      <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>Buscar y Añadir Juegos</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Buscar juegos..."
            onChange={(e) => handleSearchGames(e.target.value)}
            margin="dense"
          />

          <List>
            {searchResults.map((game) => (
              <ListItem key={game.id} button onClick={() => handleSelectGame(game.id)}>
                <Checkbox checked={selectedGames.includes(game.id)} />
                <Box display="flex" alignItems="center" gap={2}>
                  <img
                    src={game.thumbnail || game.image || '/default-image.jpg'}
                    alt={game.name}
                    style={{ width: 50, height: 50, borderRadius: 4 }}
                  />
                  <ListItemText primary={game.name} />
                </Box>
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button onClick={handleAddGames} variant="contained" color="primary">
            Añadir Juegos
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default GameLibrary;
