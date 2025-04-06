import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from "@mui/material";

const GameDetailsDialog = ({open, onClose, game}) => {
    if (!game) return null;

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Detalles de la partida</DialogTitle>
            <DialogContent>
                <Typography variant="h6">{game.boardgame.name}</Typography>
                <Typography variant="body1">
                    📅 {new Date(game.date).toLocaleString()}
                </Typography>
                <Typography variant="body1">
                    🏆 Ganador: {game.winner?.player_name || "N/A"}
                </Typography>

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
                            {game.player_scores.map((playerScore) => {
                                const playerName = playerScore.player_data?.name || "—";
                                const totalScore = playerScore.total_score;

                                const roundsPlayed = game.rounds.reduce((count, round) => {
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
                <Button onClick={onClose}>Cerrar</Button>
            </DialogActions>
        </Dialog>
    );
};

export default GameDetailsDialog;
