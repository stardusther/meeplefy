import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography
} from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import dayjs from 'dayjs';
import {colors} from '../../themes/theme.js';

const MEDALS = ['#f6c344', '#b9c3cc', '#d39a68'];

const GameDetailsDialog = ({open, onClose, game, onEdit, onDelete}) => {
    if (!game) return null;

    const scoreFor = (round, playerScoreId) =>
        round.round_scores.find((rs) => rs.player_score === playerScoreId)?.score ?? '—';
    const sortedScores = [...game.player_scores].sort((a, b) => b.total_score - a.total_score);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <Box sx={{position: 'relative', height: 180, color: '#fff'}}>
                <Box component="img" src={game.boardgame_data?.image} alt=""
                     sx={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}}/>
                <Box sx={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(14,24,34,.1) 20%, rgba(14,24,34,.88))'}}/>
                <IconButton onClick={onClose} aria-label="Cerrar"
                            sx={{position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(255,255,255,.9)', '&:hover': {backgroundColor: '#fff'}}}>
                    <CloseIcon fontSize="small"/>
                </IconButton>
                <Box sx={{position: 'absolute', left: 24, right: 24, bottom: 16}}>
                    <Typography variant="h3" component="h2">{game.boardgame_data?.name}</Typography>
                    <Typography sx={{opacity: .85, mt: 0.5}}>
                        {dayjs(game.date).format('D [de] MMMM [de] YYYY · HH:mm')}
                    </Typography>
                </Box>
            </Box>

            <DialogContent sx={{pt: 3}}>
                {game.podium?.length > 0 && (
                    <Box sx={{display: 'grid', gridTemplateColumns: `repeat(${game.podium.length}, 1fr)`, gap: 1.25, mb: 3}}>
                        {game.podium.map((entry, index) => (
                            <Box key={index} sx={{backgroundColor: colors.surface, borderRadius: '12px', p: 1.5, textAlign: 'center'}}>
                                <EmojiEventsIcon sx={{color: MEDALS[index], fontSize: 30}}/>
                                <Typography noWrap sx={{fontWeight: 700}}>{entry.name}</Typography>
                                <Typography sx={{color: colors.muted, fontSize: 14}}>{entry.score} pts</Typography>
                            </Box>
                        ))}
                    </Box>
                )}

                <Typography variant="h6" sx={{mb: 1}}>Puntuación por ronda</Typography>
                <Box sx={{overflowX: 'auto', border: `1px solid ${colors.surfaceAlt}`, borderRadius: '12px'}}>
                    <Table size="small" sx={{'& th': {fontWeight: 600, color: colors.muted, backgroundColor: colors.surface}}}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Jugador</TableCell>
                                {game.rounds.map((_, i) => <TableCell key={i} align="center">R{i + 1}</TableCell>)}
                                <TableCell align="right">Total</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {sortedScores.map((ps) => (
                                <TableRow key={ps.id} sx={{'&:last-child td': {borderBottom: 0}}}>
                                    <TableCell>{ps.player_data?.name || '—'}</TableCell>
                                    {game.rounds.map((round, i) => <TableCell key={i} align="center">{scoreFor(round, ps.id)}</TableCell>)}
                                    <TableCell align="right" sx={{fontWeight: 700}}>{ps.total_score}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Box>
            </DialogContent>

            <DialogActions sx={{px: 3, pb: 2.5, gap: 1}}>
                <Button
                    color="error"
                    onClick={() => {
                        if (confirm("¿Seguro que quieres eliminar esta partida?")) onDelete();
                    }}
                    sx={{mr: 'auto'}}
                >
                    Eliminar
                </Button>
                <Button
                    variant="contained"
                    onClick={() => { onClose(); onEdit(); }}
                    startIcon={<EditIcon/>}
                >
                    Editar
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default GameDetailsDialog;
