import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from "@mui/material";
import EventIcon from '@mui/icons-material/Event';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';

const podioEmojis = ["🥇", "🥈", "🥉"];

const GameDetailsDialog = ({open, onClose, game, onEdit, onDelete}) => {
    if (!game) return null;

    const playerIds = game.player_scores.map((p) => p.id);
    const playerMap = game.player_scores.reduce((acc, p) => {
        acc[p.id] = {
            name: p.player_data?.name || "—",
            totalScore: p.total_score,
        };
        return acc;
    }, {});

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{textAlign: 'center'}}>Detalles de la partida </DialogTitle>
            <DialogContent>

                {/* Fecha y ganador juntos */}
                <Stack direction="row" spacing={3} alignItems="center" justifyContent="center"
                       mb={2}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <EventIcon color="action"/>
                        <Typography variant="body1">
                            {new Date(game.date).toLocaleDateString("es-ES", {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </Typography>
                    </Stack>
                    {/*<Stack direction="row" alignItems="center" spacing={1}>*/}
                    {/*    <EmojiEventsIcon color="warning"/>*/}
                    {/*    <Typography variant="body1">*/}
                    {/*        Ganador: <strong>{game.winner?.name || "N/A"}</strong>*/}
                    {/*    </Typography>*/}
                    {/*</Stack>*/}
                </Stack>

                {/* Podio 🏆 */}
                {game.podium && game.podium.length > 0 && (
                    <Box textAlign="center" mb={4} sx={{mt: 6}}>
                        {/*<Typography variant="h6" gutterBottom>Podio</Typography>*/}
                        <Stack direction="row" justifyContent="center" spacing={4}>
                            {game.podium.map((entry, index) => (
                                <Box key={index} sx={{textAlign: 'center'}}>
                                    <Typography variant="h3">{podioEmojis[index]}</Typography>
                                    <Typography variant="subtitle1"
                                                fontWeight="bold">{entry.name}</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {entry.score} pts
                                    </Typography>
                                </Box>
                            ))}
                        </Stack>
                    </Box>
                )}

                {/* Tabla: Total */}
                <Typography variant="h6" align="center" gutterBottom sx={{mt: 6}}>
                    Puntuaciones Totales
                </Typography>
                <Box display="flex" justifyContent="center" mb={4}>
                    <TableContainer component={Paper} sx={{maxWidth: 600}}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Jugador</strong></TableCell>
                                    <TableCell align="center"><strong>Puntuación
                                        Total</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {game.player_scores.map((playerScore) => {
                                    const roundsPlayed = game.rounds.reduce((count, round) => {
                                        const hasScore = round.round_scores.some(
                                            (rs) => rs.player_score === playerScore.id
                                        );
                                        return hasScore ? count + 1 : count;
                                    }, 0);

                                    return (
                                        <TableRow key={playerScore.id}>
                                            <TableCell>{playerScore.player_data?.name}</TableCell>
                                            <TableCell
                                                align="center">{playerScore.total_score}</TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>

                {/* Tabla: Por ronda */}
                <Typography variant="h6" align="center" gutterBottom>
                    Puntuación por ronda
                </Typography>
                <Box display="flex" justifyContent="center">
                    <TableContainer component={Paper} sx={{maxWidth: 600}}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Jugador</strong></TableCell>
                                    {game.rounds.map((_, i) => (
                                        <TableCell key={i} align="center">
                                            <strong>Ronda {i + 1}</strong>
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {playerIds.map((playerId) => (
                                    <TableRow key={playerId}>
                                        <TableCell>{playerMap[playerId].name}</TableCell>
                                        {game.rounds.map((round, roundIdx) => {
                                            const scoreObj = round.round_scores.find(
                                                (rs) => rs.player_score === playerId
                                            );
                                            return (
                                                <TableCell key={roundIdx} align="center">
                                                    {scoreObj ? scoreObj.score : "—"}
                                                </TableCell>
                                            );
                                        })}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            </DialogContent>

            <DialogActions sx={{justifyContent: "right", px: 3, pb: 2}}>

                <Button
                    variant="contained"
                    color="primary"
                    onClick={() => {
                        onClose();
                        onEdit();
                    }}
                    startIcon={<EditIcon/>}
                >
                    Editar
                </Button>
                <Button
                    variant="outlined"
                    color="error"
                    onClick={() => {
                        if (confirm("¿Estás seguro de que quieres eliminar esta partida?")) {
                            onDelete();
                        }
                    }}
                    sx={{ml: 1}}
                >
                    Eliminar
                </Button>
                <Button onClick={onClose} color="inherit" startIcon={<CloseIcon/>}>
                    Cerrar
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default GameDetailsDialog;
