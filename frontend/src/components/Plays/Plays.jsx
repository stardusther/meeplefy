import {useEffect, useState} from "react";
import {Box, Button} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import api from "../../axiosConfig";
import {useSnackbar} from 'notistack';

// Datetime picker
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import {useAuth} from "../../common/AuthContext.jsx";
import DiceSelector from "../Dice/DiceSelector.jsx";
import MetricsCards from "./MetricsCards.jsx";
import GameDetailsDialog from "./GameDetailsDialog.jsx";
import LastPlayCard from "./LastPlayCard.jsx";
import LatestPlaysList from "./LatestPlaysList.jsx";
import {MostPlayedGamesCard, PlayedWithCard, PlaysPerMonthCard, useUserStats} from "./UserStats.jsx";
import PageHeader from "../../common/PageHeader.jsx";
import GameDialogStepper from "./GameDialog/GameDialogStepper.jsx"; // spanish locale
dayjs.locale('es');

const Plays = () => {
    const {user} = useAuth();
    const {enqueueSnackbar} = useSnackbar();

    const [metrics, setMetrics] = useState({gamesPlayed: 0, gamesWon: 0, bestScore: 0});
    const [latestGames, setLatestGames] = useState([]);
    const [selectedGame, setSelectedGame] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [openAddDialog, setOpenAddDialog] = useState(false);
    const [wantsCalendarEvent, setWantsCalendarEvent] = useState(false);
    const [availablePlayers, setAvailablePlayers] = useState([]);
    const [statsRefreshKey, setStatsRefreshKey] = useState(0);
    const stats = useUserStats(statsRefreshKey);

    const [newGame, setNewGame] = useState({
        boardgame: "",
        date: new Date().toISOString().slice(0, 16),
        players: [],
        rounds: 1,
    });

    const [searchTerm, setSearchTerm] = useState("");
    const [filteredGames, setFilteredGames] = useState([]);

    const getPlayerId = (player) => {
        return player?.account_user_data?.player_account ?? player?.id;
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchTerm.trim()) searchGames(searchTerm);
            else setFilteredGames([]);
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    useEffect(() => {
        if (openAddDialog) fetchPlayers();
    }, [openAddDialog]);

    useEffect(() => {
        if (openAddDialog) {
            if (!selectedGame) setNewGame(getEmptyGame());
            fetchPlayers();
        }
    }, [openAddDialog]);

    useEffect(() => {
        if (openAddDialog && selectedGame) {
            setSearchTerm(selectedGame.boardgame_data.name || "");
        }
    }, [openAddDialog, selectedGame]);

    const fetchPlayers = async () => {
        try {
            const res = await api.get("/player/", {params: {user: user.id}});
            setAvailablePlayers(res.data.results || res.data);
        } catch (error) {
            console.error("Error fetching players", error);
            enqueueSnackbar("Error cargando jugadores", {variant: "error"});
        }
    };

    const getEmptyGame = () => ({
        boardgame: "",
        date: new Date().toISOString().slice(0, 16),
        players: [{
            id: user.player_account,
            name: user.username || "Tú",
            profile_picture: user.picture || null,
            account_user_data: {
                picture: user.picture,
            },
            scores: [""], // Una ronda por defecto
        }],
        rounds: 1,
    });


    const searchGames = async (term) => {
        try {
            const res = await api.get(`/boardgame/?search=${term}`, {params: {limit: 5}});
            setFilteredGames(res.data.results);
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
                api.get("/play/get_best_score/")
            ]);
            setMetrics({
                gamesPlayed: playedRes.data,
                gamesWon: wonRes.data,
                bestScore: bestRes.data
            });
        } catch (error) {
            console.error("Error fetching metrics:", error);
            enqueueSnackbar("Error fetching metrics", {variant: 'error'});
        }
    };

    const fetchLatestGames = async () => {
        try {
            const res = await api.get("/play/", {
                params: {
                    limit: 10,
                    players: user.player_account
                }
            });
            setLatestGames(res.data.results);
        } catch (error) {
            console.error("Error fetching latest games:", error);
            enqueueSnackbar("Error fetching latest games", {variant: 'error'});
        }
    };

    const fetchGameDetails = async (gameId) => {
        try {
            const res = await api.get(`/play/${gameId}/`);
            const game = res.data;
            setSelectedGame(game);
            setOpenDialog(true);

            const players = game.player_scores.map((ps) => {
                const scores = game.rounds.map((round) => {
                    const scoreObj = round.round_scores.find(rs => rs.player_score === ps.id);
                    return scoreObj?.score ?? "";
                });
                return {
                    id: ps.player_data.id,
                    name: ps.player_data.name,
                    profile_picture: ps.player_data.account_user_data?.picture || null,
                    account_user_data: ps.player_data.account_user_data || null,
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

    const handleCreatePlayer = async (name, isSelf = false) => {
        if (!name.trim()) {
            enqueueSnackbar("El nombre del jugador no puede estar vacío", {variant: "warning"});
            return null;
        }
        try {
            const res = await api.post("/player/", {
                name,
                created_by: user.id,
                account_user: isSelf ? user.id : null
            });
            const createdPlayer = res.data;
            setAvailablePlayers(prev => [...prev, createdPlayer]);
            enqueueSnackbar(`Jugador "${createdPlayer.name}" creado correctamente`, {variant: "success"});
            return createdPlayer;
        } catch (error) {
            console.error("Error creando jugador:", error);
            enqueueSnackbar("Error creando jugador", {variant: "error"});
            return null;
        }
    };

    const handleAddPlayer = () => {
        setNewGame(prev => ({
            ...prev,
            players: [...prev.players, {name: "", scores: Array(prev.rounds).fill("")}],
        }));
    };

    const handleRoundsChange = (value) => {
        setNewGame(prev => ({
            ...prev,
            rounds: value,
            players: prev.players.map(player => ({
                ...player,
                scores: Array.from({length: value}, (_, i) => player.scores?.[i] || "")
            }))
        }));
    };

    const handleRemovePlayer = (index) => {
        setNewGame(prev => ({
            ...prev,
            players: prev.players.filter((_, i) => i !== index),
        }));
    };

    const handlePlayerChange = (index, playerObject) => {
        const updatedPlayers = [...newGame.players];
        updatedPlayers[index] = {
            ...updatedPlayers[index],
            id: playerObject.id,
            name: playerObject.name,
            profile_picture: playerObject.account_user_data?.picture || null,
            account_user_data: playerObject.account_user_data || null,
        };
        setNewGame(prev => ({...prev, players: updatedPlayers}));
    };

    const handleScoreChange = (playerIndex, roundIndex, value) => {
        const updatedPlayers = [...newGame.players];
        updatedPlayers[playerIndex].scores[roundIndex] = value;
        setNewGame(prev => ({...prev, players: updatedPlayers}));
    };

    const handleDeleteGame = async (gameId) => {
        try {
            await api.delete(`/play/${gameId}/`);
            enqueueSnackbar("Partida eliminada correctamente", {variant: "success"});
            setOpenDialog(false);
            setSelectedGame(null);
            await fetchLatestGames();
            await fetchMetrics();
            setStatsRefreshKey(prev => prev + 1);
        } catch (error) {
            console.error("Error deleting game:", error);
            enqueueSnackbar("Error al eliminar la partida", {variant: "error"});
        }
    };

    const handleSubmitNewGame = async () => {
        try {
            const res = await api.post("/play/create_full_game/", {
                boardgame: newGame.boardgame,
                date: newGame.date,
                players: newGame.players.map(player => ({
                    player: getPlayerId(player),
                    scores: player.scores.map(score => Number(score) || 0),
                })),
                rounds: newGame.rounds,
                wants_calendar_event: wantsCalendarEvent, // Add this line
            });

            enqueueSnackbar("Partida añadida correctamente", {variant: "success"});

            setOpenAddDialog(false);
            setSelectedGame(null);
            setNewGame(getEmptyGame());
            setWantsCalendarEvent(false);
            await fetchLatestGames();
            await fetchMetrics();
            setStatsRefreshKey(prev => prev + 1);
        } catch (error) {
            enqueueSnackbar("Error al añadir un nuevo juego", {variant: "error"});
            console.error("Error adding new game:", error);
        }
    };


    const handleSubmitEditGame = async () => {
        if (!selectedGame?.id) return;

        try {
            await api.patch(`/play/${selectedGame.id}/update_full_game/`, {
                boardgame: newGame.boardgame,
                date: newGame.date,
                players: newGame.players.map(player => ({
                    player: getPlayerId(player),
                    scores: player.scores.map(score => Number(score) || 0),
                })),
                rounds: newGame.rounds,
            });

            setOpenAddDialog(false);
            setSelectedGame(null);
            setNewGame(getEmptyGame());
            await fetchLatestGames();
            await fetchMetrics();
            setStatsRefreshKey(prev => prev + 1);
        } catch (error) {
            enqueueSnackbar("Error updating game", {variant: 'error'});
            console.error("Error updating game:", error);
        }
    };

    const handleCloseDialog = () => {
        setOpenAddDialog(false);
        setSelectedGame(null);
        setNewGame(getEmptyGame());
    };

    const startNewPlay = () => {
        setSelectedGame(null);
        setSearchTerm("");
        setOpenAddDialog(true);
    };

    const grid = (cols) => ({gridColumn: {xs: '1 / -1', lg: `span ${cols}`}, minWidth: 0});

    return (
        <Box>
            <PageHeader
                title="Tablero"
                subtitle={dayjs().format('dddd, D [de] MMMM').replace(/^./, (c) => c.toUpperCase())}
            >
                <Button variant="contained" startIcon={<AddIcon/>} onClick={startNewPlay}>
                    Añadir partida
                </Button>
            </PageHeader>

            <MetricsCards metrics={{...metrics, winRate: stats.winRate}} playsPerMonth={stats.playsPerMonth}/>

            <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 2.25, mt: 2.25}}>
                <Box sx={grid(6)}>
                    <LastPlayCard game={latestGames[0]} onOpen={fetchGameDetails} onAdd={startNewPlay}/>
                </Box>
                <Box sx={grid(6)}>
                    <LatestPlaysList games={latestGames.slice(1, 6)} userId={user.id} onOpen={fetchGameDetails}/>
                </Box>
                <Box sx={grid(7)}><PlaysPerMonthCard data={stats.playsPerMonth}/></Box>
                <Box sx={grid(5)}><DiceSelector/></Box>
                <Box sx={grid(7)}><MostPlayedGamesCard data={stats.mostPlayedGames}/></Box>
                <Box sx={grid(5)}><PlayedWithCard data={stats.mostPlayedWith}/></Box>
            </Box>

            <GameDialogStepper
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
                wantsCalendarEvent={wantsCalendarEvent}
                setWantsCalendarEvent={setWantsCalendarEvent}
            />

            {selectedGame && (
                <GameDetailsDialog
                    open={openDialog}
                    onClose={() => setOpenDialog(false)}
                    game={selectedGame}
                    onEdit={() => {
                        setOpenDialog(false);
                        setOpenAddDialog(true);
                    }}
                    onDelete={() => handleDeleteGame(selectedGame.id)}
                />
            )}
        </Box>
    );
};

export default Plays;