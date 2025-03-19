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
  DialogTitle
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

const GameLibrary = () => {
  const { libraryId } = useParams();
  const [libraryTitle, setLibraryTitle] = useState("");
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [filteredGames, setFilteredGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const { user } = useAuth();
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [gameToDelete, setGameToDelete] = useState(null);
  const [isDeleteMode, setIsDeleteMode] = useState(false); // Estado para activar/desactivar la eliminación

  const fetchCategoriesAndTags = async () => {
    try {
      const [categoriesResponse, tagsResponse] = await Promise.all([
        api.get("/boardgame_category/"),
        api.get("/boardgame_tag/")
      ]);
      setCategories(categoriesResponse.data.results);
      setTags(tagsResponse.data.results);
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

  useEffect(() => {
    fetchCategoriesAndTags();
    fetchLibraryGames();
  }, [libraryId]);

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

  const handleSearch = (text) => {
    setSearchText(text);
    fetchLibraryGames(selectedCategories, selectedTags, text);
  };

  // 📌 Función para activar/desactivar el modo de eliminación
  const toggleDeleteMode = () => {
    setIsDeleteMode(!isDeleteMode);
  };

  // 📌 Función para abrir el diálogo de confirmación de eliminación
  const confirmDeleteGame = (game) => {
    setGameToDelete(game);
    setOpenDeleteDialog(true);
  };

  // 📌 Función para eliminar el juego de la biblioteca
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

      <GameCard game={game.boardgame_data} status={game.status} notes={game.notes} height={300}/>
    </Grid>
  ))}
</Grid>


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
