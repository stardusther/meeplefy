import {Box, Button, Card, Typography} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import AddIcon from '@mui/icons-material/Add';
import dayjs from 'dayjs';
import {colors} from '../../themes/theme.js';

const pillSx = {
    display: 'inline-block',
    fontSize: 12,
    fontWeight: 600,
    backgroundColor: 'rgba(255,255,255,.15)',
    px: 1.25,
    py: 0.6,
    borderRadius: 99,
    backdropFilter: 'blur(6px)',
};

// Large card with the cover of the most recent play and its podium.
const LastPlayCard = ({game, onOpen, onAdd}) => {
    if (!game) {
        return (
            <Card sx={{p: 3.5, minHeight: 360, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 1.5,
                background: `linear-gradient(120deg, ${colors.navy}, #33536f)`, color: '#fff'}}>
                <Typography variant="h3" component="h2">Aún no hay partidas</Typography>
                <Typography sx={{color: '#c9d8e6', maxWidth: 380}}>
                    Registra tu primera partida y aquí verás quién ganó y cómo quedó la puntuación.
                </Typography>
                <Button variant="contained" onClick={onAdd} startIcon={<AddIcon/>}
                        sx={{mt: 1, backgroundColor: colors.background, color: colors.ink, '&:hover': {backgroundColor: '#fff'}}}>
                    Añadir partida
                </Button>
            </Card>
        );
    }

    const podium = game.podium || [];
    const top = Math.max(...podium.map((p) => p.score), 1);
    const players = game.number_of_players;

    return (
        <Card onClick={() => onOpen(game.id)}
              sx={{position: 'relative', minHeight: 360, height: '100%', overflow: 'hidden', color: '#fff', cursor: 'pointer',
                  '&:hover img': {transform: 'scale(1.03)'}}}>
            <Box component="img" src={game.boardgame_data.image} alt=""
                 sx={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .4s'}}/>
            <Box sx={{position: 'absolute', inset: 0,
                background: 'linear-gradient(90deg, rgba(14,24,34,.92) 0%, rgba(14,24,34,.6) 55%, rgba(14,24,34,.15))'}}/>
            <Box sx={{position: 'relative', p: 3.25, height: '100%', minHeight: 360, boxSizing: 'border-box', maxWidth: {xs: '100%', sm: '72%'},
                display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 2}}>
                <Box>
                    <Box sx={pillSx}>
                        Última partida · {dayjs(game.date).format('D MMM')} · {players} {players === 1 ? 'jugador' : 'jugadores'}
                    </Box>
                    <Typography variant="h2" sx={{mt: 1.25, mb: 0.5}}>{game.boardgame_data.name}</Typography>
                    <Typography sx={{opacity: .8}}>
                        {game.number_of_rounds} {game.number_of_rounds === 1 ? 'ronda' : 'rondas'}
                    </Typography>
                </Box>

                <Box sx={{display: 'grid', gap: 1}}>
                    {podium.map((p, i) => (
                        <Box key={`${p.name}-${i}`} sx={{display: 'grid', gridTemplateColumns: '22px 1fr auto', gap: 1.25, alignItems: 'center', fontWeight: 600}}>
                            {i === 0 ? <EmojiEventsIcon sx={{fontSize: 20, color: '#f6c344'}}/> : <span/>}
                            <Box sx={{height: 8, borderRadius: 99, backgroundColor: 'rgba(255,255,255,.15)', overflow: 'hidden'}}>
                                <Box sx={{height: '100%', width: `${Math.max(4, (p.score / top) * 100)}%`, backgroundColor: colors.background, opacity: i === 0 ? 1 : 0.6}}/>
                            </Box>
                            <span>{p.name} · {p.score}</span>
                        </Box>
                    ))}
                </Box>

                <Box>
                    <Button variant="contained" onClick={(e) => { e.stopPropagation(); onOpen(game.id); }}
                            sx={{backgroundColor: colors.surfaceAlt, color: colors.ink, '&:hover': {backgroundColor: '#fff'}}}>
                        Ver partida
                    </Button>
                </Box>
            </Box>
        </Card>
    );
};

export default LastPlayCard;
