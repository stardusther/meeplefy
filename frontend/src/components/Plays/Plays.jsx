import {useEffect, useState} from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    CardMedia,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    IconButton,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import api from "../../axiosConfig";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import {useSnackbar} from 'notistack';
import SearchBar from "../../common/SearchBar.jsx";
import DiceLauncher from '../Dice/DiceLauncher.jsx';

// Datetime picker
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {AdapterDayjs} from '@mui/x-date-pickers/AdapterDayjs';
import {DatePicker, TimePicker} from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import {useAuth} from "../../common/AuthContext.jsx"; // spanish locale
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
    const [newGame, setNewGame] = useState({
        boardgame: "",
        date: new Date().toISOString().slice(0, 16), // Formato para input datetime-local
        players: [{name: "", score: ""}],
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
            console.log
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
                    name: ps.player_data.name,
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

    const handlePlayerChange = (index, value) => {
        const updatedPlayers = [...newGame.players];
        updatedPlayers[index].name = value;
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
                    name: player.name,
                    scores: player.scores.map((score) => Number(score) || 0),
                })),
                rounds: newGame.rounds,
            });

            setOpenAddDialog(false);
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
                    name: player.name,
                    scores: player.scores.map((score) => Number(score) || 0),
                })),
                rounds: newGame.rounds,
            });

            setOpenAddDialog(false);
            fetchLatestGames();
        } catch (error) {
            enqueueSnackbar("Error updating game", {variant: 'error'})

            console.error("Error updating game:", error);
        }
    };

    const handleCloseDialog = () => {
        setOpenAddDialog(false);
        setSelectedGame(null); // salir del modo edición
    };


    return (
        <Box sx={{p: 3}}>

            {/* Métricas */}
            <Grid container spacing={2} justifyContent="center">
                <Grid item xs={12} sm={4}>
                    <Card sx={{
                        textAlign: "center",
                        p: 2,
                        minHeight: 135,
                        flexGrow: 1,
                        display: "flex",
                        alignItems: "top",
                        justifyContent: "top",
                        flexDirection: 'column'
                    }}>
                        <Typography variant="h6" sx={{marginBottom: 1}}>Partidas
                            jugadas</Typography>
                        <Typography variant="h1">{metrics.gamesPlayed}</Typography>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card sx={{
                        textAlign: "center",
                        p: 2,
                        minHeight: 135,
                        flexGrow: 1,
                        display: "flex",
                        alignItems: "top",
                        justifyContent: "top",
                        flexDirection: 'column'
                    }}>
                        <Typography variant="h6" sx={{marginBottom: 1}}>Partidas
                            ganadas</Typography>
                        <Typography variant="h1">{metrics.gamesWon}</Typography>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card sx={{
                        textAlign: "center",
                        minHeight: 135,
                        flexGrow: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: 'column'
                    }}>
                        <Typography variant="h6">Mejor puntuación</Typography>
                        <Typography variant="h1">{metrics.bestScore}</Typography>
                        <span>pts</span>
                    </Card>
                </Grid>
            </Grid>

            {/* Diálogo para añadir partida */}
            <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)} fullWidth
                    maxWidth="md">
                <DialogTitle>
                    {selectedGame ? "Editar partida" : "Añadir nueva partida"}
                </DialogTitle>

                <DialogContent>

                    <SearchBar
                        placeholder="Buscar juego..."
                        onSearch={(value) => setSearchTerm(value)}
                    />
                    {filteredGames.length > 0 ? (
                        <Box>
                            {filteredGames.map((game) => (
                                <Paper
                                    key={game.id}
                                    sx={{
                                        p: 1,
                                        my: 1,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        backgroundColor: newGame.boardgame === game.id ? '#e0f7fa' : 'white',
                                        '&:hover': {boxShadow: 3}
                                    }}
                                    onClick={() => setNewGame({...newGame, boardgame: game.id})}
                                >
                                    <img
                                        src={game.image}
                                        alt={game.name}
                                        style={{
                                            width: 60,
                                            height: 60,
                                            objectFit: 'cover',
                                            borderRadius: 8,
                                            marginRight: 16,
                                        }}
                                    />
                                    <Typography variant="body1">{game.name}</Typography>
                                </Paper>

                            ))}
                        </Box>
                    ) : searchTerm ? (
                        <Typography sx={{mt: 2, color: 'text.secondary'}}>
                            No se encontraron juegos con ese nombre.
                        </Typography>
                    ) : (
                        <Typography color="textSecondary" sx={{mt: 2, textAlign: "center"}}>
                            Escribe para buscar juegos.
                        </Typography>
                    )}

                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <DatePicker
                                    label="Fecha"
                                    format="DD/MM/YYYY"
                                    value={dayjs(newGame.date)}
                                    onChange={(newDate) => {
                                        const current = dayjs(newGame.date);
                                        const updated = current
                                            .set('year', newDate.year())
                                            .set('month', newDate.month())
                                            .set('date', newDate.date());
                                        setNewGame({...newGame, date: updated.toISOString()});
                                    }}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            margin: 'normal',
                                        },
                                    }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TimePicker
                                    label="Hora"
                                    ampm={false} // esto activa formato 24h
                                    format="HH:mm"
                                    value={dayjs(newGame.date)}
                                    onChange={(newTime) => {
                                        const current = dayjs(newGame.date);
                                        const updated = current
                                            .set('hour', newTime.hour())
                                            .set('minute', newTime.minute());
                                        setNewGame({...newGame, date: updated.toISOString()});
                                    }}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            margin: 'normal',
                                        },
                                    }}
                                />
                            </Grid>
                        </Grid>
                    </LocalizationProvider>


                    <TextField
                        fullWidth
                        label="Número de rondas"
                        type="number"
                        value={newGame.rounds}
                        onChange={(e) => handleRoundsChange(Number(e.target.value))}
                        margin="normal"
                    />

                    <Typography variant="h6" sx={{mt: 2}}>
                        Jugadores y Puntuaciones
                    </Typography>

                    <TableContainer component={Paper} sx={{mt: 2}}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Acción</strong></TableCell>
                                    <TableCell><strong>Jugador</strong></TableCell>
                                    {Array.from({length: newGame.rounds}, (_, i) => (
                                        <TableCell
                                            key={i}><strong>Ronda {i + 1}</strong></TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {newGame.players.map((player, playerIndex) => (
                                    <TableRow key={playerIndex}>
                                        <TableCell>
                                            <IconButton color="error"
                                                        onClick={() => handleRemovePlayer(playerIndex)}>
                                                <DeleteIcon/>
                                            </IconButton>
                                        </TableCell>
                                        <TableCell sx={{width: 200, minWidth: 150}}>
                                            <TextField
                                                value={player.name}
                                                onChange={(e) => handlePlayerChange(playerIndex, e.target.value)}
                                                fullWidth
                                                inputProps={{
                                                    style: {
                                                        fontWeight: 'bold',
                                                    },
                                                }}
                                            />
                                        </TableCell>
                                        {Array.from({length: newGame.rounds}, (_, roundIndex) => (
                                            <TableCell key={roundIndex} align="center"
                                                       sx={{minWidth: 120}}>
                                                <TextField
                                                    type="number"
                                                    value={player.scores?.[roundIndex] || ""}
                                                    onChange={(e) => handleScoreChange(playerIndex, roundIndex, e.target.value)}
                                                    fullWidth
                                                    inputProps={{
                                                        style: {
                                                            textAlign: 'center',
                                                            inputMode: 'numeric',
                                                        }
                                                    }}
                                                />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <Button onClick={handleAddPlayer} sx={{mt: 1}}>
                        + Añadir Jugador
                    </Button>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancelar</Button>

                    <Button
                        onClick={selectedGame ? handleSubmitEditGame : handleSubmitNewGame}
                        variant="contained"
                        color="primary"
                    >
                        {selectedGame ? "Actualizar Partida" : "Guardar"}
                    </Button>


                </DialogActions>
            </Dialog>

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
                                    <Card
                                        sx={{
                                            position: 'relative',
                                            height: 300,
                                            cursor: 'pointer',
                                            overflow: 'hidden',
                                        }}
                                        onClick={() => fetchGameDetails(game.id)}
                                    >
                                        {/* Imagen */}
                                        <CardMedia
                                            component="img"
                                            image={game.boardgame_data.image}
                                            alt={game.boardgame_data.name}
                                            sx={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                            }}
                                        />

                                        {/* Badge: jugadores */}
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                top: 8,
                                                left: 8,
                                                backgroundColor: 'rgba(0,0,0,0.7)',
                                                color: 'white',
                                                padding: '4px 10px',
                                                borderRadius: 2,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1,
                                                fontSize: 12,
                                            }}
                                        >
                                            <PeopleAltIcon sx={{fontSize: 16}}/>
                                            {game.number_of_players} jugadores
                                        </Box>

                                        {/* Badge: fecha */}
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                top: 8,
                                                right: 8,
                                                backgroundColor: 'rgba(0,0,0,0.7)',
                                                color: 'white',
                                                padding: '4px 10px',
                                                borderRadius: 2,
                                                fontSize: 12,
                                            }}
                                        >
                                            {new Date(game.date).toLocaleDateString()}
                                        </Box>

                                        {/* Nombre del juego abajo */}
                                        <CardContent
                                            sx={{
                                                position: 'absolute',
                                                bottom: 0,
                                                width: '100%',
                                                background: 'rgba(0,0,0,0.6)',
                                                color: 'white',
                                                padding: 1.5,
                                            }}
                                        >
                                            <Typography variant="subtitle1" sx={{fontWeight: 500}}>
                                                {game.boardgame_data.name}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>

                            ))}
                        </Grid>
                        <ArrowForwardIosIcon sx={{cursor: "pointer"}} onClick={handleNext}/>
                    </Box>)}
            </Box>

            {/* Diálogo de detalles de la partida */}
            {selectedGame && (
                <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                    <DialogTitle>Detalles de la partida</DialogTitle>
                    <DialogContent>
                        <Typography variant="h6">{selectedGame.boardgame.name}</Typography>
                        <Typography
                            variant="body1">📅 {new Date(selectedGame.date).toLocaleString()}</Typography>
                        <Typography variant="body1">🏆
                            Ganador: {selectedGame.winner?.player_name || "N/A"}</Typography>

                        <TableContainer component={Paper} sx={{mt: 2}}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Jugador</strong></TableCell>
                                        <TableCell><strong>Puntuación Total</strong></TableCell>
                                        <TableCell><strong>Rondas</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {selectedGame.player_scores.map((playerScore) => {
                                        const playerName = playerScore.player_data?.name || "—";
                                        const totalScore = playerScore.total_score;

                                        // Contar cuántas rondas tienen puntuación para este jugador
                                        const roundsPlayed = selectedGame.rounds.reduce((count, round) => {
                                            const hasScore = round.round_scores.some(
                                                (rs) => rs.player_score === playerScore.id
                                            );
                                            return hasScore ? count + 1 : count;
                                        }, 0);

                                        return (
                                            <TableRow key={playerScore.id}>
                                                <TableCell>{playerName}</TableCell>
                                                <TableCell>{totalScore}</TableCell>
                                                <TableCell>{roundsPlayed}</TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setOpenDialog(false)}>Cerrar</Button>
                    </DialogActions>
                </Dialog>
            )}

            <h1 style={{textAlign: 'center', margin: '2rem 0'}}>Lanzador de Dados 🐉</h1>
            <DiceLauncher/>

        </Box>

    );
};

export default Plays;
