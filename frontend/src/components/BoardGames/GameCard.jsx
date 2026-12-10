import {useState} from 'react';
import {Box, Card, IconButton, Tooltip, Typography} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import ScheduleIcon from '@mui/icons-material/Schedule';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import CheckIcon from '@mui/icons-material/Check';
import api from "../../axiosConfig.js";
import {useAuth} from "../../common/AuthContext.jsx";
import {colors} from '../../themes/theme.js';

export const STATUS_LABELS = {
    owned: {label: 'Lo tengo', color: colors.win},
    whishlist: {label: 'Lo quiero', color: '#b26b00'},
    loaned: {label: 'Prestado', color: '#7a3aa0'},
};

export const formatRange = (min, max, unit = '') => {
    if (!min && !max) return '—';
    if (!max || min === max) return `${min || max}${unit}`;
    return `${min}–${max}${unit}`;
};

// Saves the liked flag or the owned status of a game for the current user.
export async function saveUserBoardgame(userId, boardgameId, changes) {
    const res = await api.get(`/user_boardgame/?user=${userId}&boardgame=${boardgameId}`);
    const existing = res.data.results[0];
    if (existing) {
        await api.patch(`/user_boardgame/${existing.id}/`, changes);
    } else {
        await api.post('/user_boardgame/', {user: userId, boardgame: boardgameId, ...changes});
    }
}

const actionSx = (on, onColor) => ({
    width: 34,
    height: 34,
    borderRadius: '10px',
    backgroundColor: on ? onColor : '#fff',
    color: on ? '#fff' : colors.ink,
    boxShadow: '0 2px 8px rgba(14,24,34,.18)',
    '&:hover': {backgroundColor: on ? onColor : '#fff', transform: 'scale(1.06)'},
    '& svg': {fontSize: 18},
});

// Cover card: square image, rating, quick "own" and "like" buttons, and details below.
// `corner` replaces the quick buttons (used for the remove button in a library).
const GameCard = ({game, status, liked: likedProp, onViewMore, corner}) => {
    const {user} = useAuth();
    const [owned, setOwned] = useState((status ?? game.status) === 'owned');
    const [liked, setLiked] = useState(!!(likedProp ?? game.liked));
    const shownStatus = status ?? null;
    const rating = parseFloat(game.average_rating);

    const toggle = async (e, field) => {
        e.stopPropagation();
        if (field === 'liked') {
            const next = !liked;
            setLiked(next);
            try { await saveUserBoardgame(user.id, game.id, {liked: next}); } catch (err) { console.error(err); setLiked(!next); }
        } else {
            const next = !owned;
            setOwned(next);
            try { await saveUserBoardgame(user.id, game.id, {status: next ? 'owned' : null}); } catch (err) { console.error(err); setOwned(!next); }
        }
    };

    return (
        <Card
            onClick={() => onViewMore && onViewMore(game)}
            sx={{
                cursor: 'pointer',
                height: '100%',
                transition: 'transform .18s, box-shadow .18s',
                '&:hover': {transform: 'translateY(-3px)', boxShadow: '0 12px 28px rgba(24,35,46,.14)'},
                '&:hover .quick-actions, &:focus-within .quick-actions': {opacity: 1},
            }}
        >
            <Box sx={{position: 'relative', aspectRatio: '1', backgroundColor: colors.surface}}>
                {game.image && (
                    <Box component="img" src={game.image} alt={game.name} loading="lazy"
                         sx={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}}/>
                )}
                {rating > 0 && (
                    <Box sx={{position: 'absolute', left: 10, top: 10, display: 'flex', alignItems: 'center', gap: 0.4,
                        backgroundColor: 'rgba(14,24,34,.75)', color: '#fff', fontSize: 12, fontWeight: 700, px: 1, py: 0.4, borderRadius: 99}}>
                        <StarIcon sx={{fontSize: 14}}/>{rating.toFixed(1)}
                    </Box>
                )}
                {corner && (
                    <Box sx={{position: 'absolute', right: 8, top: 8, zIndex: 2}} onClick={(e) => e.stopPropagation()}>{corner}</Box>
                )}
                <Box className="quick-actions"
                     sx={{position: 'absolute', right: 8, top: 8, display: corner ? 'none' : 'flex', gap: 0.75, opacity: {xs: 1, md: 0}, transition: 'opacity .15s'}}>
                    <Tooltip title={owned ? 'Lo tengo' : 'Marcar como «Lo tengo»'}>
                        <IconButton size="small" aria-pressed={owned} onClick={(e) => toggle(e, 'owned')} sx={actionSx(owned, colors.navy)}>
                            <CheckIcon/>
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={liked ? 'Te gusta' : 'Me gusta'}>
                        <IconButton size="small" aria-pressed={liked} onClick={(e) => toggle(e, 'liked')} sx={actionSx(liked, colors.dice[20])}>
                            {liked ? <FavoriteIcon/> : <FavoriteBorderIcon/>}
                        </IconButton>
                    </Tooltip>
                </Box>
                {shownStatus && STATUS_LABELS[shownStatus] && (
                    <Box sx={{position: 'absolute', left: 10, bottom: 10, fontSize: 11, fontWeight: 700, px: 1, py: 0.4,
                        borderRadius: 99, backgroundColor: '#fff', color: STATUS_LABELS[shownStatus].color}}>
                        {STATUS_LABELS[shownStatus].label}
                    </Box>
                )}
            </Box>
            <Box sx={{px: 1.75, pt: 1.5, pb: 1.75}}>
                <Typography noWrap title={game.name} sx={{fontWeight: 600, fontSize: 14}}>{game.name}</Typography>
                <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5, color: colors.muted, fontSize: 12, mt: 0.25, '& svg': {fontSize: 15}}}>
                    <PeopleOutlineIcon/>{formatRange(game.min_num_players, game.max_num_players)}
                    <Box component="span" sx={{mx: 0.25}}>·</Box>
                    <ScheduleIcon/>{formatRange(game.min_playing_time, game.max_playing_time, ' min')}
                </Box>
            </Box>
        </Card>
    );
};

export default GameCard;
