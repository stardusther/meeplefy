import {useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    IconButton,
    InputAdornment,
    InputLabel,
    MenuItem,
    OutlinedInput,
    Select,
    TextField,
    Tooltip,
    Typography
} from "@mui/material";
import {useSnackbar} from "notistack";
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SearchIcon from '@mui/icons-material/Search';

import GameCard, {STATUS_LABELS} from "./GameCard.jsx";
import GameDetailsDialog from "./GameDetailDialog.jsx";
import {gameGridSx} from "./GameSection.jsx";
import {searchFieldSx} from "./LibraryList.jsx";
import AddGameDialog from "../../common/AddGameDialog.jsx";
import PageHeader from "../../common/PageHeader.jsx";
import api from "../../axiosConfig.js";
import {useAuth} from "../../common/AuthContext.jsx";
import {colors} from '../../themes/theme.js';

const STATUS_TABS = [{key: 'all', label: 'Todos'}, ...Object.entries(STATUS_LABELS).map(([key, v]) => ({key, label: v.label}))];

const filterSx = {
    minWidth: 150,
    flex: '1 1 150px',
    '& .MuiOutlinedInput-root': {backgroundColor: 'rgba(255,255,255,.85)'},
    '& fieldset': {borderColor: 'transparent'},
};

const GameLibrary = () => {
    const {libraryId} = useParams();
    const {user} = useAuth();
    const {enqueueSnackbar} = useSnackbar();

    const [libraryTitle, setLibraryTitle] = useState("");
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);

    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedTags, setSelectedTags] = useState([]);
    const [numPlayers, setNumPlayers] = useState("");
    const [playingTime, setPlayingTime] = useState("");
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState('all');

    const [selectedGame, setSelectedGame] = useState(null);
    const [openAddDialog, setOpenAddDialog] = useState(false);
    const [isDeleteMode, setIsDeleteMode] = useState(false);
    const [gameToDelete, setGameToDelete] = useState(null);

    useEffect(() => {
        Promise.all([api.get("/boardgame_category/"), api.get("/boardgame_tag/")])
            .then(([cats, tgs]) => {
                setCategories(cats.data.results ?? cats.data);
                setTags(tgs.data.results ?? tgs.data);
            })
            .catch((err) => {
                console.error(err);
                enqueueSnackbar("No se han podido cargar los filtros.", {variant: "error"});
            });
    }, [libraryId]);

    const fetchLibraryGames = async () => {
        try {
            const [gamesResponse, libraryResponse] = await Promise.all([
                api.get("/user_boardgame/", {
                    params: {
                        library: libraryId,
                        categories: selectedCategories.length ? selectedCategories.join(",") : undefined,
                        tags: selectedTags.length ? selectedTags.join(",") : undefined,
                        search: searchText || undefined,
                        num_players: numPlayers || undefined,
                        playing_time: playingTime || undefined,
                    },
                }),
                api.get(`/library/${libraryId}/`),
            ]);
            setGames(gamesResponse.data.results);
            setLibraryTitle(libraryResponse.data.title);
        } catch (err) {
            console.error(err);
            enqueueSnackbar("No se ha podido cargar la biblioteca.", {variant: "error"});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(fetchLibraryGames, 250);
        return () => clearTimeout(timer);
    }, [libraryId, selectedCategories, selectedTags, numPlayers, playingTime, searchText]);

    const handleDeleteGame = async () => {
        if (!gameToDelete) return;
        try {
            await api.delete(`/user_boardgame/${gameToDelete.id}/`);
            enqueueSnackbar("Juego quitado de la biblioteca.", {variant: "success"});
            fetchLibraryGames();
        } catch (err) {
            console.error(err);
            enqueueSnackbar("Error al quitar el juego.", {variant: "error"});
        } finally {
            setGameToDelete(null);
        }
    };

    const shown = games.filter((g) => statusFilter === 'all' || g.status === statusFilter);
    const hasFilters = searchText || selectedCategories.length || selectedTags.length || numPlayers || playingTime;

    if (loading) {
        return <Box sx={{display: 'flex', justifyContent: 'center', py: 8}}><CircularProgress/></Box>;
    }

    return (
        <Box>
            <Button component={Link} to="/library" startIcon={<ArrowBackIcon/>} size="small"
                    sx={{color: colors.subtle, mb: 1, ml: -1, px: 1}}>
                Biblioteca
            </Button>

            <PageHeader
                title={libraryTitle || `Biblioteca #${libraryId}`}
                subtitle={`${games.length} ${games.length === 1 ? 'juego' : 'juegos'}${hasFilters ? ' con estos filtros' : ''}`}
            >
                <Button
                    onClick={() => setIsDeleteMode((v) => !v)}
                    startIcon={isDeleteMode ? <CloseIcon/> : <DeleteOutlineIcon/>}
                    sx={{backgroundColor: 'rgba(255,255,255,.7)', color: colors.ink, '&:hover': {backgroundColor: '#fff'}}}
                >
                    {isDeleteMode ? 'Terminar' : 'Quitar juegos'}
                </Button>
                <Button variant="contained" startIcon={<AddIcon/>} onClick={() => setOpenAddDialog(true)}>
                    Añadir juego
                </Button>
            </PageHeader>

            <Box sx={{display: 'flex', gap: 1.25, flexWrap: 'wrap', alignItems: 'center', mb: 2}}>
                <TextField
                    size="small"
                    placeholder="Buscar en esta biblioteca…"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    InputProps={{startAdornment: <InputAdornment position="start"><SearchIcon sx={{color: colors.muted}}/></InputAdornment>}}
                    sx={{...searchFieldSx, flex: '2 1 240px'}}
                />
                <FormControl size="small" sx={filterSx}>
                    <InputLabel>Categorías</InputLabel>
                    <Select multiple value={selectedCategories} onChange={(e) => setSelectedCategories(e.target.value)}
                            input={<OutlinedInput label="Categorías"/>}
                            renderValue={(ids) => ids.length === 1 ? categories.find((c) => c.id === ids[0])?.name : `${ids.length} categorías`}>
                        {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                    </Select>
                </FormControl>
                <FormControl size="small" sx={filterSx}>
                    <InputLabel>Etiquetas</InputLabel>
                    <Select multiple value={selectedTags} onChange={(e) => setSelectedTags(e.target.value)}
                            input={<OutlinedInput label="Etiquetas"/>}
                            renderValue={(ids) => ids.length === 1 ? tags.find((t) => t.id === ids[0])?.name : `${ids.length} etiquetas`}>
                        {tags.map((t) => <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>)}
                    </Select>
                </FormControl>
                <FormControl size="small" sx={{...filterSx, flex: '0 1 140px', minWidth: 120}}>
                    <InputLabel>Jugadores</InputLabel>
                    <Select value={numPlayers} onChange={(e) => setNumPlayers(e.target.value)} input={<OutlinedInput label="Jugadores"/>}>
                        <MenuItem value="">Todos</MenuItem>
                        {[1, 2, 3, 4, 5, 6, 7, "8+"].map((n) => <MenuItem key={n} value={n}>{n}</MenuItem>)}
                    </Select>
                </FormControl>
                <TextField
                    size="small"
                    label="Minutos máx."
                    type="number"
                    value={playingTime}
                    onChange={(e) => setPlayingTime(e.target.value)}
                    sx={{...filterSx, flex: '0 1 170px'}}
                />
            </Box>

            <Box role="tablist" sx={{display: 'inline-flex', gap: 0.5, p: 0.5, borderRadius: '12px', backgroundColor: 'rgba(255,255,255,.6)', mb: 2.25}}>
                {STATUS_TABS.map(({key, label}) => {
                    const on = statusFilter === key;
                    const count = key === 'all' ? games.length : games.filter((g) => g.status === key).length;
                    return (
                        <Box key={key} component="button" role="tab" aria-selected={on} onClick={() => setStatusFilter(key)}
                             sx={{border: 0, cursor: 'pointer', font: 'inherit', fontSize: 14, px: 1.75, py: 0.9, borderRadius: '9px',
                                 backgroundColor: on ? '#fff' : 'transparent', color: on ? colors.ink : colors.subtle,
                                 fontWeight: on ? 600 : 500, boxShadow: on ? '0 1px 3px rgba(24,35,46,.08)' : 'none'}}>
                            {label} <Box component="span" sx={{color: colors.muted, fontWeight: 500, ml: 0.25}}>{count}</Box>
                        </Box>
                    );
                })}
            </Box>

            {shown.length === 0 ? (
                <Box sx={{textAlign: 'center', py: 6, color: colors.subtle}}>
                    <Typography sx={{mb: 2}}>
                        {games.length === 0 && !hasFilters ? 'Esta biblioteca está vacía.' : 'No hay juegos con estos filtros.'}
                    </Typography>
                    {games.length === 0 && !hasFilters && (
                        <Button variant="contained" startIcon={<AddIcon/>} onClick={() => setOpenAddDialog(true)}>Añadir juego</Button>
                    )}
                </Box>
            ) : (
                <Box sx={gameGridSx}>
                    {shown.map((game) => (
                        <GameCard
                            key={game.id}
                            game={game.boardgame_data}
                            status={game.status}
                            liked={game.liked}
                            onViewMore={setSelectedGame}
                            corner={isDeleteMode && (
                                <Tooltip title="Quitar de la biblioteca">
                                    <IconButton size="small" onClick={() => setGameToDelete(game)}
                                                sx={{backgroundColor: '#fff', color: 'error.main', boxShadow: '0 2px 8px rgba(14,24,34,.18)', '&:hover': {backgroundColor: '#fff'}}}>
                                        <DeleteOutlineIcon fontSize="small"/>
                                    </IconButton>
                                </Tooltip>
                            )}
                        />
                    ))}
                </Box>
            )}

            <AddGameDialog
                open={openAddDialog}
                onClose={() => setOpenAddDialog(false)}
                libraryId={libraryId}
                onGameAdded={fetchLibraryGames}
                showThumbnails={true}
                user_id={user.id}
            />

            <GameDetailsDialog game={selectedGame} open={!!selectedGame} onClose={() => setSelectedGame(null)}/>

            <Dialog open={!!gameToDelete} onClose={() => setGameToDelete(null)} maxWidth="xs">
                <DialogTitle>¿Quitar «{gameToDelete?.boardgame_data?.name}»?</DialogTitle>
                <DialogContent>
                    <Typography sx={{color: colors.subtle}}>
                        Se quitará de tus juegos y de todas tus bibliotecas, junto con su estado y tu «Me gusta».
                    </Typography>
                </DialogContent>
                <DialogActions sx={{px: 3, pb: 2}}>
                    <Button onClick={() => setGameToDelete(null)} color="inherit">Cancelar</Button>
                    <Button onClick={handleDeleteGame} color="error" variant="contained">Quitar</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default GameLibrary;
