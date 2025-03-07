import {useEffect, useState} from "react";
import {useParams} from "react-router-dom";
import {
    Box,
    Button,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    OutlinedInput,
    Select,
    Typography
} from "@mui/material";
import GameCard from "./GameCard.jsx";
import SearchBar from "../../common/SearchBar.jsx";
import api from "../../axiosConfig.js";
import {useAuth} from "../../common/AuthContext.jsx";
import {useSnackbar} from "notistack";
import AddGameDialog from "../../common/AddGameDialog.jsx";
import ClassTwoToneIcon from '@mui/icons-material/ClassTwoTone';
import AddIcon from '@mui/icons-material/Add';

const GameLibrary = () => {
    const {libraryId} = useParams();
    const [libraryTitle, setLibraryTitle] = useState("");
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedTags, setSelectedTags] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [filteredGames, setFilteredGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const {enqueueSnackbar} = useSnackbar();
    const [openAddDialog, setOpenAddDialog] = useState(false);
    const {user} = useAuth();

    const fetchCategoriesAndTags = async () => {
        try {
            const [categoriesResponse, tagsResponse] = await Promise.all([
                api.get("/boardgame_category/"),
                api.get("/boardgame_tag/")
            ]);
            setCategories(categoriesResponse.data.results);
            setTags(tagsResponse.data.results);
        } catch (err) {
            enqueueSnackbar("Failed to load filters.", {variant: "error"});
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
            enqueueSnackbar("Failed to load data. Please try again.", {variant: "error"});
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


    if (loading) {
        return <Typography variant="h6">Cargando biblioteca...</Typography>;
    }

    return (
        <Box sx={{p: 4}}>

            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box display="flex" alignItems="center">

                    <ClassTwoToneIcon fontSize="large" sx={{mr: 1, color: "primary.main"}}/>

                    <Typography variant="h4" gutterBottom>
                        {libraryTitle || `Biblioteca #${libraryId}`}
                    </Typography>
                </Box>

                <Box display="flex" gap={2}>
                    <Button variant="contained" color="primary"
                            onClick={() => setOpenAddDialog(true)}>
                        <AddIcon/> Añadir Juego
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

            <Box display="flex" gap={2} mb={3} width="100%" flexWrap="wrap">
                {/* Barra de búsqueda ocupa la mitad del espacio */}
                <SearchBar
                    placeholder="Buscar juegos en la biblioteca..."
                    onSearch={handleSearch}
                    sx={{flex: 2}} // Ocupa el doble de espacio que los filtros
                />

                {/* Contenedor para los filtros, ocupando la otra mitad */}
                <Box sx={{display: "flex", flex: 1, gap: 2}}>
                    {/* Filtro de Categorías */}
                    <FormControl sx={{flex: 1, minWidth: 200, maxWidth: 300}}>
                        <InputLabel>Categorías</InputLabel>
                        <Select
                            multiple
                            value={selectedCategories}
                            onChange={handleCategoryChange}
                            input={<OutlinedInput label="Categorías"/>}
                            renderValue={(selected) =>
                                selected.map((id) => categories.find((cat) => cat.id === id)?.name).join(", ")
                            }
                        >
                            {categories.map((category) => (
                                <MenuItem key={category.id} value={category.id}>
                                    {category.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {/* Filtro de Tags */}
                    <FormControl sx={{flex: 1, minWidth: 200, maxWidth: 300}}>
                        <InputLabel>Tags</InputLabel>
                        <Select
                            multiple
                            value={selectedTags}
                            onChange={handleTagChange}
                            input={<OutlinedInput label="Tags"/>}
                            renderValue={(selected) =>
                                selected.map((id) => tags.find((tag) => tag.id === id)?.name).join(", ")
                            }
                        >
                            {tags.map((tag) => (
                                <MenuItem key={tag.id} value={tag.id}>
                                    {tag.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
            </Box>


            {filteredGames.length === 0 ? (
                <Typography variant="body1">No hay juegos disponibles en esta
                    biblioteca.</Typography>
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
