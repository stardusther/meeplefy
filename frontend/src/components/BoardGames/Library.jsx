import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Button,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  Typography,
  IconButton,
  Dialog,
  DialogActions,
  DialogTitle,
  TextField
} from "@mui/material";
import GameCard from "./GameCard.jsx";
import SearchBar from "../../common/SearchBar.jsx";
import api from "../../axiosConfig.js";
import { useAuth } from "../../common/AuthContext.jsx";
import { useSnackbar } from "notistack";
import AddGameDialog from "../../common/AddGameDialog.jsx";
import ClassTwoToneIcon from '@mui/icons-material/ClassTwoTone';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CancelIcon from '@mui/icons-material/Cancel';
import GameDetailsDialog from "./GameDetailDialog.jsx";

const GameLibrary = () => {
  const { libraryId } = useParams();
  const [libraryTitle, setLibraryTitle] = useState("");
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [numPlayers, setNumPlayers] = useState("");
  const [playingTime, setPlayingTime] = useState("");
  const [searchText, setSearchText] = useState("");
  const [filteredGames, setFilteredGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);

  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const { user } = useAuth();

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [gameToDelete, setGameToDelete] = useState(null);
  const [isDeleteMode, setIsDeleteMode] = useState(false);

  const fetchCategoriesAndTags = async () => {
    try {
      const [categoriesResponse, tagsResponse] = await Promise.all([
        api.get("/boardgame_category/"),
        api.get("/boardgame_tag/")
      ]);
      console.log("Category response:", categoriesResponse.data);
      setCategories(categoriesResponse.data);
      setTags(tagsResponse.data);
    } catch (err) {
      enqueueSnackbar("Failed to load filters.", { variant: "error" });
      console.error(err);
    }
  };

  const fetchLibraryGames = async (categories = [], tags = [], search = "") => {
    try {
      const [gamesResponse, libraryResponse] = await Promise.all([
        api.get("/user_boardgame/", {
          params: {
            library: libraryId,
            categories: categories.length > 0 ? categories.join(",") : undefined,
            tags: tags.length > 0 ? tags.join(",") : undefined,
            search: search || undefined,
            num_players: numPlayers || undefined,
            playing_time: playingTime || undefined,
          },
        }),
        api.get(`/library/${libraryId}/`),
      ]);

      setFilteredGames(gamesResponse.data.results);
      setLibraryTitle(libraryResponse.data.title);
    } catch (err) {
      enqueueSnackbar("Failed to load data. Please try again.", { variant: "error" });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewMore = (game) => {
    setSelectedGame(game);
  };


  useEffect(() => {
    fetchCategoriesAndTags();
  }, [libraryId]);

  useEffect(() => {
    fetchLibraryGames(selectedCategories, selectedTags, searchText);
  }, [libraryId, selectedCategories, selectedTags, numPlayers, playingTime, searchText]);

  const handleCategoryChange = (event) => {
    const value = event.target.value;
    setSelectedCategories(value);
    fetchLibraryGames(value, selectedTags, searchText);
  };

  const handleTagChange = (event) => {
    const value = event.target.value;
    setSelectedTags(value);
    fetchLibraryGames(selectedCategories, value, searchText);
  };

  const handlePlayersChange = (event) => {
    setNumPlayers(event.target.value);
  };

  const handleTimeChange = (event) => {
    setPlayingTime(event.target.value);
  };

  const handleSearch = (text) => {
    setSearchText(text);
    fetchLibraryGames(selectedCategories, selectedTags, text);
  };

  const toggleDeleteMode = () => {
    setIsDeleteMode(!isDeleteMode);
  };

  const confirmDeleteGame = (game) => {
    setGameToDelete(game);
    setOpenDeleteDialog(true);
  };

  const handleDeleteGame = async () => {
    if (!gameToDelete) return;
    try {
      await api.delete(`/user_boardgame/${gameToDelete.id}/`);
      enqueueSnackbar("Juego eliminado con éxito.", { variant: "success" });
      fetchLibraryGames(); // Recargar la lista después de la eliminación
    } catch (err) {
      enqueueSnackbar("Error al eliminar el juego.", { variant: "error" });
      console.error(err);
    } finally {
      setOpenDeleteDialog(false);
      setGameToDelete(null);
    }
  };

  if (loading) {
    return <Typography variant="h6">Cargando biblioteca...</Typography>;
  }

  return (
    <Box sx={{ p: 4 }}>
      {/* Encabezado */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center">
          <ClassTwoToneIcon fontSize="large" sx={{ mr: 1, color: "primary.main" }} />
          <Typography variant="h4" gutterBottom>
            {libraryTitle || `Biblioteca #${libraryId}`}
          </Typography>
        </Box>

        <Box display="flex" gap={2}>
          <Button variant="contained" color="primary" onClick={() => setOpenAddDialog(true)}>
            <AddIcon /> Añadir Juego
          </Button>
          <Button
            variant="contained"
            color={isDeleteMode ? "secondary" : "error"}
            onClick={toggleDeleteMode}
          >
            {isDeleteMode ? <CancelIcon /> : <DeleteIcon />} {isDeleteMode ? "Cancelar" : "Eliminar Juegos"}
          </Button>
        </Box>
      </Box>

      <AddGameDialog
        open={openAddDialog}
        onClose={() => setOpenAddDialog(false)}
        libraryId={libraryId}
        onGameAdded={fetchLibraryGames}
        showThumbnails={true}
        user_id={user.id}
      />

      <SearchBar placeholder="Buscar juegos en la biblioteca..." onSearch={handleSearch} sx={{ flex: 2 }} />

      <Box display="flex" gap={2} mb={3} width="100%">
        <FormControl sx={{ flex: 1, minWidth: 200 }}>
          <InputLabel>Categorías</InputLabel>
          <Select multiple value={selectedCategories} onChange={handleCategoryChange} input={<OutlinedInput label="Categorías" />}>
            {categories.map((category) => (
              <MenuItem key={category.id} value={category.id}>
                {category.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ flex: 1, minWidth: 200 }}>
          <InputLabel>Tags</InputLabel>
          <Select multiple value={selectedTags} onChange={handleTagChange} input={<OutlinedInput label="Tags" />}>
            {tags.map((tag) => (
              <MenuItem key={tag.id} value={tag.id}>
                {tag.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ flex: 1, minWidth: 150 }}>
          <InputLabel>Número de Jugadores</InputLabel>
          <Select value={numPlayers} onChange={handlePlayersChange} input={<OutlinedInput label="Número de Jugadores" />}>
            <MenuItem value="">Todos</MenuItem>
            {[1, 2, 3, 4, 5, 6, 7, "8+"].map((num) => (
              <MenuItem key={num} value={num}>{num}</MenuItem>
            ))}
          </Select>
        </FormControl>

         <TextField
          label="Tiempo de Juego (min)"
          type="number"
          value={playingTime}
          onChange={handleTimeChange}
          sx={{ flex: 1, minWidth: 150 }}
        />
      </Box>

      {/* Grid de Juegos */}
      <Grid container spacing={2}>
  {filteredGames.map((game) => (
    <Grid item xs={12} sm={6} md={4} lg={3} key={game.id} sx={{ position: "relative" }}>
      {/* Icono de eliminación solo cuando el modo de eliminación está activado */}
      {isDeleteMode && (
        <IconButton
          color="error"
          onClick={() => confirmDeleteGame(game)}
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            zIndex: 10, // Asegura que el icono esté sobre la tarjeta
            backgroundColor: "rgba(255,255,255,0.8)",
            borderRadius: "20%",
            boxShadow: 2,
            "&:hover": { backgroundColor: "rgba(255,255,255,1)" }
          }}
        >
          <DeleteIcon />
        </IconButton>
      )}

      <GameCard game={game.boardgame_data} status={game.status} onViewMore={handleViewMore}
                height={300}/>
    </Grid>
  ))}
</Grid>

      {/* Dialog de Detalles del Juego */}
      <GameDetailsDialog
          game={selectedGame}
          open={!!selectedGame}
          onClose={() => setSelectedGame(null)}
      />


      {/* Diálogo de Confirmación */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>¿Eliminar juego?</DialogTitle>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancelar</Button>
          <Button onClick={handleDeleteGame} color="error" variant="contained">Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default GameLibrary;
