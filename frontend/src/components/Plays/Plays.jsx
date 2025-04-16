import {useEffect, useState} from "react";
import {Box, Button, Divider, Grid, Typography,} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import api from "../../axiosConfig";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import {useSnackbar} from 'notistack';

// Datetime picker
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import {useAuth} from "../../common/AuthContext.jsx";
import DiceSelector from "../Dice/DiceSelector.jsx";
import MetricsCards from "./MetricsCards.jsx";
import GameCard from "./GameCard.jsx";
import GameDetailsDialog from "./GameDetailsDialog.jsx";
import GameDialog from "./GameDialog.jsx"; // spanish locale
dayjs.locale('es');

const Plays = () => {
    const {user} = useAuth();
    const [metrics, setMetrics] = useState({
        gamesPlayed: 0,
        gamesWon: 0,
        bestScore: 0,
    });
    const [latestGames, setLatestGames] = useState([]);
    const [selectedGame, setSelectedGame] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [openAddDialog, setOpenAddDialog] = useState(false);
    const [gamesList, setGamesList] = useState([]);
    const {enqueueSnackbar} = useSnackbar();
    const [availablePlayers, setAvailablePlayers] = useState([]);

    const [newGame, setNewGame] = useState({
        boardgame: "",
        date: new Date().toISOString().slice(0, 16),
        players: [{id: "", scores: [""]}],
        rounds: 1,
    });


    const [searchTerm, setSearchTerm] = useState("");
    const [filteredGames, setFilteredGames] = useState([]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchTerm.trim()) {
                searchGames(searchTerm);
            } else {
                setFilteredGames([]);
            }
        }, 300); // debounce

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    useEffect(() => {
        if (openAddDialog) {
            fetchPlayers();
        }
    }, [openAddDialog]);

    const fetchPlayers = async () => {
        try {
            const res = await api.get("/player/", {
                params: {
                    user: user.id
                }
            });
            setAvailablePlayers(res.data.results || res.data); // según API
        } catch (error) {
            console.error("Error fetching players", error);
            enqueueSnackbar("Error cargando jugadores", {variant: "error"});
        }
    };

    const getEmptyGame = () => ({
    boardgame: "",
    date: new Date().toISOString().slice(0, 16),
    players: [{ id: "", scores: [""] }],
    rounds: 1,
});


    const searchGames = async (term) => {
        try {
            const response = await api.get(`/boardgame/?search=${term}`, {
                params: {limit: 5}
            });
            setFilteredGames(response.data.results);
        } catch (error) {
            console.error("Error buscando juegos:", error);
            enqueueSnackbar("Error buscando juegos", {variant: "error"});
        }
    };

    useEffect(() => {
        fetchMetrics();
        fetchLatestGames();
    }, []);

    const fetchMetrics = async () => {
        try {
            const [playedRes, wonRes, bestRes] = await Promise.all([
                api.get("/play/get_games_played/"),
                api.get("/play/get_games_won/"),
                api.get("/play/get_best_score/"),
            ]);
            setMetrics({
                gamesPlayed: playedRes.data,
                gamesWon: wonRes.data,
                bestScore: bestRes.data,
            });
        } catch (error) {
            console.error("Error fetching metrics:", error);
            enqueueSnackbar("Error fetching metrics", {variant: 'error'})
        }
    };

    const fetchLatestGames = async () => {
        try {
            const response = await api.get("/play/", {
                params: {
                    limit: 5,
                    user: user.id
                }
            });
            setLatestGames(response.data.results);
        } catch (error) {
            console.error("Error fetching latest games:", error);
            enqueueSnackbar("Error fetching latest games", {variant: 'error'})
        }
    };

    const fetchGameDetails = async (gameId) => {
        try {
            const response = await api.get(`/play/${gameId}/`);
            const game = response.data;
            setSelectedGame(game);
            setOpenDialog(true);

            // Reconstruir jugadores con sus puntuaciones por ronda
            const players = game.player_scores.map((ps) => {
                const scores = game.rounds.map((round) => {
                    const scoreObj = round.round_scores.find(
                        (rs) => rs.player_score === ps.id
                    );
                    return scoreObj?.score ?? "";
                });

                return {
                    id: ps.player_data.id,
                    scores,
                };
            });

            setNewGame({
                boardgame: game.boardgame_data.id,
                date: game.date,
                rounds: game.number_of_rounds,
                players,
            });

        } catch (error) {
            console.error("Error fetching game details:", error);
            enqueueSnackbar("Error fetching game details", {variant: "error"});
        }
    };


    const handlePrev = () => {
        setCurrentIndex((prevIndex) => (prevIndex === 0 ? latestGames.length - 1 : prevIndex - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prevIndex) => (prevIndex === latestGames.length - 1 ? 0 : prevIndex + 1));
    };

    const handleCreatePlayer = async (name, isMainUser = false) => {
        if (!name.trim()) {
            enqueueSnackbar("El nombre del jugador no puede estar vacío", {variant: "warning"});
            return null;
        }

        try {
            const response = await api.post("/player/", {
                name,
                is_main_user: isMainUser,
                user: user.id
            });

            const createdPlayer = response.data;

            setAvailablePlayers((prev) => [...prev, createdPlayer]);

            enqueueSnackbar(`Jugador "${createdPlayer.name}" creado correctamente`, {variant: "success"});

            return createdPlayer;
        } catch (error) {
            console.error("Error creando jugador:", error);
            enqueueSnackbar("Error creando jugador", {variant: "error"});
            return null;
        }
    };


    // ADD PLAY
    const handleAddPlayer = () => {
        setNewGame((prev) => ({
            ...prev,
            players: [
                ...prev.players,
                {name: "", scores: Array(prev.rounds).fill("")}, // Asegurar matriz de puntuaciones
            ],
        }));
    };

    const handleRoundsChange = (value) => {
        setNewGame((prev) => ({
            ...prev,
            rounds: value,
            players: prev.players.map((player) => ({
                ...player,
                scores: Array.from({length: value}, (_, i) => player.scores?.[i] || ""), // Ajusta longitud de scores
            })),
        }));
    };

    const handleRemovePlayer = (index) => {
        setNewGame((prev) => ({
            ...prev,
            players: prev.players.filter((_, i) => i !== index),
        }));
    };

    const handlePlayerChange = (index, id) => {
        const updatedPlayers = [...newGame.players];
        updatedPlayers[index].id = id;
        setNewGame((prev) => ({...prev, players: updatedPlayers}));
    };


    const handleScoreChange = (playerIndex, roundIndex, value) => {
        const updatedPlayers = [...newGame.players];
        updatedPlayers[playerIndex].scores[roundIndex] = value;
        setNewGame((prev) => ({...prev, players: updatedPlayers}));
    };

    const handleSubmitNewGame = async () => {
        try {
            await api.post("/play/create_full_game/", {
                boardgame: newGame.boardgame,
                date: newGame.date,
                players: newGame.players.map((player) => ({
                    player: player.id,
                    scores: player.scores.map((score) => Number(score) || 0),
                })),
                rounds: newGame.rounds,
            });

            setOpenAddDialog(false);
            setSelectedGame(null);
            setNewGame(getEmptyGame());  // limpiar el formulario
            fetchLatestGames();

        } catch (error) {
            enqueueSnackbar("Error adding new game", {variant: 'error'})

            console.error("Error adding new game:", error);
        }
    };

    const handleSubmitEditGame = async () => {
        if (!selectedGame?.id) return;

        try {
            await api.patch(`/play/${selectedGame.id}/update_full_game/`, {
                boardgame: newGame.boardgame,
                date: newGame.date,
                players: newGame.players.map((player) => ({
                    player: player.id,
                    scores: player.scores.map((score) => Number(score) || 0),
                })),

                rounds: newGame.rounds,
            });

            setOpenAddDialog(false);
            setSelectedGame(null);
            setNewGame(getEmptyGame());  // limpiar el formulario
            fetchLatestGames();

        } catch (error) {
            enqueueSnackbar("Error updating game", {variant: 'error'})

            console.error("Error updating game:", error);
        }
    };

    const handleCloseDialog = () => {
        setOpenAddDialog(false);
        setSelectedGame(null);
        setNewGame(getEmptyGame());
    };

    return (
        <Box sx={{p: 3}}>

            <MetricsCards metrics={metrics}/>

            {/* Diálogo para añadir partida */}
            <GameDialog
                open={openAddDialog}
                onClose={handleCloseDialog}
                onSubmit={selectedGame ? handleSubmitEditGame : handleSubmitNewGame}
                newGame={newGame}
                setNewGame={setNewGame}
                isEditing={!!selectedGame}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                filteredGames={filteredGames}
                handleAddPlayer={handleAddPlayer}
                handleRemovePlayer={handleRemovePlayer}
                handlePlayerChange={handlePlayerChange}
                handleScoreChange={handleScoreChange}
                handleRoundsChange={handleRoundsChange}
                availablePlayers={availablePlayers}
                handleCreatePlayer={handleCreatePlayer}
                user={user}
            />

            {/* Últimas partidas */}
            <Box sx={{mt: 4}}>
                {/* Botón "Añadir Partida" */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h5">Últimas partidas</Typography>
                    <Button variant="contained" color="primary" startIcon={<AddIcon/>}
                            onClick={() => setOpenAddDialog(true)}>
                        Añadir Partida
                    </Button>
                </Box>

                {latestGames.length === 0 ? (
                        <Typography variant="body1" sx={{textAlign: "center", mt: 3}}>
                            No hay partidas registradas aún. ¡Juega una y vuelve más tarde!
                        </Typography>
                    ) :
                    (<Box display="flex" alignItems="center">
                        <ArrowBackIosIcon sx={{cursor: "pointer"}} onClick={handlePrev}/>
                        <Grid container spacing={2} justifyContent="center">
                            {latestGames.slice(currentIndex, currentIndex + 4).map((game) => (
                                <Grid item key={game.id} xs={12} sm={6} md={3}>
                                    <GameCard game={game} onClick={fetchGameDetails}/>
                                </Grid>
                            ))}
                        </Grid>
                        <ArrowForwardIosIcon sx={{cursor: "pointer"}} onClick={handleNext}/>
                    </Box>)}
            </Box>

            {/* Diálogo de detalles de la partida */}
            {selectedGame && (
                <GameDetailsDialog
                    open={openDialog}
                    onClose={() => setOpenDialog(false)}
                    game={selectedGame}
                    onEdit={() => {
                        setOpenDialog(false);       // cerrar detalles
                        setOpenAddDialog(true);     // abrir el modal de edición
                    }}
                />
            )}
            <Divider sx={{marginTop: 10}}/>
            <DiceSelector/>

        </Box>

    );
};

export default Plays;
