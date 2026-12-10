import {Box, Typography} from '@mui/material';
import dayjs from 'dayjs';
import DashboardCard from '../../common/DashboardCard.jsx';
import {colors} from '../../themes/theme.js';

const resultSx = (won) => ({
    fontSize: 12,
    fontWeight: 700,
    px: 1.25,
    py: 0.5,
    borderRadius: 99,
    backgroundColor: won ? colors.winBg : '#f1f4f7',
    color: won ? colors.win : colors.muted,
});

// Recent plays with the other players and whether the user won.
const LatestPlaysList = ({games, userId, onOpen}) => (
    <DashboardCard title="Partidas anteriores" sx={{minHeight: 360, height: '100%'}}>
        {games.length === 0 ? (
            <Typography sx={{color: colors.muted, fontSize: 14}}>
                Cuando juegues más partidas aparecerán aquí.
            </Typography>
        ) : (
            <Box sx={{display: 'grid', gap: 0.25}}>
                {games.map((game) => {
                    const won = game.winner?.account_user === userId;
                    const others = (game.player_scores || [])
                        .map((ps) => ps.player_data)
                        .filter((p) => p && p.account_user !== userId)
                        .map((p) => p.name);
                    return (
                        <Box key={game.id} onClick={() => onOpen(game.id)}
                             sx={{display: 'grid', gridTemplateColumns: '56px 1fr auto', gap: 1.75, alignItems: 'center',
                                 p: 1.25, borderRadius: '12px', cursor: 'pointer', transition: 'background-color .15s',
                                 '&:hover': {backgroundColor: colors.surface}}}>
                            <Box component="img" src={game.boardgame_data.image} alt=""
                                 sx={{width: 56, height: 56, borderRadius: '12px', objectFit: 'cover'}}/>
                            <Box sx={{minWidth: 0}}>
                                <Typography noWrap sx={{fontWeight: 600, fontSize: 15}}>{game.boardgame_data.name}</Typography>
                                <Typography noWrap sx={{color: colors.muted, fontSize: 13}}>
                                    {dayjs(game.date).format('D MMM')}{others.length ? ` · ${others.join(', ')}` : ''}
                                </Typography>
                            </Box>
                            <Box sx={resultSx(won)}>{won ? 'Victoria' : 'Derrota'}</Box>
                        </Box>
                    );
                })}
            </Box>
        )}
    </DashboardCard>
);

export default LatestPlaysList;
