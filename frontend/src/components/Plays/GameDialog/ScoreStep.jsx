import {
    Box,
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

const ScoreStep = ({
                       newGame,
                       handleRoundsChange,
                       handleScoreChange
                   }) => {
    return (
        <Box>
            <TextField
                fullWidth
                label="Número de rondas"
                type="number"
                value={newGame.rounds}
                onChange={(e) => handleRoundsChange(Number(e.target.value))}
                margin="normal"
                inputProps={{min: 1}}
            />

            <Typography variant="h6" sx={{mt: 2}}>
                Puntuaciones por ronda
            </Typography>

            <TableContainer component={Paper} sx={{mt: 2}}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><strong>Jugador</strong></TableCell>
                            {Array.from({length: newGame.rounds}, (_, i) => (
                                <TableCell key={i}
                                           align="center"><strong>Ronda {i + 1}</strong></TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {newGame.players.map((player, playerIndex) => (
                            <TableRow key={playerIndex}>
                                <TableCell>{player.name || `Jugador ${playerIndex + 1}`}</TableCell>
                                {Array.from({length: newGame.rounds}, (_, roundIndex) => (
                                    <TableCell key={roundIndex} align="center">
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
        </Box>
    );
};

export default ScoreStep;
