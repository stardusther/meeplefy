import {
    Box,
    Button,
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
    Typography
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchBar from "../../common/SearchBar.jsx";
import {LocalizationProvider} from "@mui/x-date-pickers/LocalizationProvider";
import {AdapterDayjs} from "@mui/x-date-pickers/AdapterDayjs";
import {DatePicker, TimePicker} from "@mui/x-date-pickers";
import dayjs from "dayjs";
import SearchResultItem from "./SearchResultItem.jsx";

const GameDialog = ({
                        open, onClose, onSubmit,
                        newGame, setNewGame,
                        isEditing,
                        searchTerm, setSearchTerm, filteredGames,
                        handleAddPlayer, handleRemovePlayer,
                        handlePlayerChange, handleScoreChange,
                        handleRoundsChange
                    }) => {
    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>
                {isEditing ? "Editar partida" : "Añadir nueva partida"}
            </DialogTitle>

            <DialogContent>

                <SearchBar
                    placeholder="Buscar juego..."
                    onSearch={(value) => setSearchTerm(value)}
                />
                {filteredGames.length > 0 ? (
                    <Box>
                        {filteredGames.map((game) => (
                            <SearchResultItem
                                key={game.id}
                                game={game}
                                isSelected={newGame.boardgame === game.id}
                                onSelect={(id) => setNewGame({...newGame, boardgame: id})}
                            />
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
                                ampm={false}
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
                                    <TableCell key={i}><strong>Ronda {i + 1}</strong></TableCell>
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
                <Button onClick={onClose}>Cancelar</Button>
                <Button onClick={onSubmit} variant="contained" color="primary">
                    {isEditing ? "Actualizar Partida" : "Guardar"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default GameDialog;
