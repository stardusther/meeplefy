import {useEffect, useState} from 'react';
import {Box, Button, CircularProgress, Drawer, IconButton, ListItemIcon, Menu, MenuItem, Typography} from '@mui/material';
import {useSnackbar} from 'notistack';
import StarIcon from '@mui/icons-material/Star';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import AddIcon from '@mui/icons-material/Add';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import LibraryAddOutlinedIcon from '@mui/icons-material/LibraryAddOutlined';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

import api from '../../axiosConfig';
import {useAuth} from '../../common/AuthContext.jsx';
import {formatRange, saveUserBoardgame} from './GameCard.jsx';
import {AUTOMATIC_LIBRARIES} from './LibraryList.jsx';
import {colors} from '../../themes/theme.js';

const lightButtonSx = {backgroundColor: colors.surfaceAlt, color: colors.ink, '&:hover': {backgroundColor: '#e2eaf2'}};

const Fact = ({label, children}) => (
    <Box sx={{backgroundColor: colors.surface, borderRadius: '12px', px: 1.5, py: 1.25, minWidth: 0}}>
        <Typography sx={{color: colors.muted, fontSize: 12}}>{label}</Typography>
        <Typography noWrap sx={{fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', gap: 0.4}}>{children}</Typography>
    </Box>
);

const money = (n) => `${Number(n).toFixed(2).replace('.', ',')} €`;

// Side panel with a game's details, quick actions and shop prices.
const GameDetailsDialog = ({game, open, onClose}) => {
    const {user} = useAuth();
    const {enqueueSnackbar} = useSnackbar();

    const [prices, setPrices] = useState([]);
    const [loadingPrices, setLoadingPrices] = useState(false);
    const [owned, setOwned] = useState(false);
    const [liked, setLiked] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [libraries, setLibraries] = useState([]);
    const [libraryMenu, setLibraryMenu] = useState(null);

    useEffect(() => {
        if (!game?.id || !open) return;
        setOwned(game.status === 'owned');
        setLiked(!!game.liked);
        setExpanded(false);
        setPrices([]);
        setLoadingPrices(true);
        api.get(`/boardgame/${game.id}/get_boardgame_prices/`)
            .then((res) => setPrices(res.data || []))
            .catch((err) => console.error('Error al cargar precios:', err))
            .finally(() => setLoadingPrices(false));
    }, [game, open]);

    const toggle = async (field) => {
        const isLike = field === 'liked';
        const next = isLike ? !liked : !owned;
        (isLike ? setLiked : setOwned)(next);
        try {
            await saveUserBoardgame(user.id, game.id, isLike ? {liked: next} : {status: next ? 'owned' : null});
        } catch (err) {
            console.error(err);
            (isLike ? setLiked : setOwned)(!next);
            enqueueSnackbar('No se ha podido guardar el cambio', {variant: 'error'});
        }
    };

    const openLibraryMenu = async (anchor) => {
        setLibraryMenu(anchor);
        try {
            const res = await api.get('/library/', {params: {user: user.id}});
            setLibraries((res.data.results || res.data).filter((l) => !AUTOMATIC_LIBRARIES.includes(l.title)));
        } catch (err) {
            console.error(err);
        }
    };

    const addToLibrary = async (library) => {
        setLibraryMenu(null);
        try {
            await api.post(`/library/${library.id}/add_boardgames/`, {boardgame_ids: [game.id]});
            enqueueSnackbar(`Añadido a «${library.title}»`, {variant: 'success'});
        } catch (err) {
            console.error(err);
            enqueueSnackbar('No se ha podido añadir a la biblioteca', {variant: 'error'});
        }
    };

    if (!game) return null;

    const rating = parseFloat(game.average_rating);
    const best = prices.length ? Math.min(...prices.map((p) => Number(p.total_price))) : null;
    const sortedPrices = [...prices].sort((a, b) => Number(a.total_price) - Number(b.total_price));
    const description = game.description || '';
    const longDescription = description.length > 420;

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            PaperProps={{sx: {width: {xs: '100%', sm: 520}, borderRadius: 0}}}
        >
            <Box sx={{position: 'relative', height: 300, flexShrink: 0, overflow: 'hidden', backgroundColor: colors.navy}}>
                {game.image && <Box component="img" src={game.image} alt="" sx={{width: '100%', height: '100%', objectFit: 'cover'}}/>}
                <Box sx={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(14,24,34,.88))'}}/>
                <IconButton onClick={onClose} aria-label="Cerrar"
                            sx={{position: 'absolute', right: 14, top: 14, backgroundColor: 'rgba(255,255,255,.92)', '&:hover': {backgroundColor: '#fff'}}}>
                    <CloseIcon/>
                </IconButton>
                <Typography variant="h3" component="h2"
                            sx={{position: 'absolute', left: 24, right: 24, bottom: 18, color: '#fff'}}>
                    {game.name}
                </Typography>
            </Box>

            <Box sx={{p: 3, pt: 2.5}}>
                <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.25, mb: 2.25}}>
                    <Fact label="Valoración">
                        {rating > 0 ? <><StarIcon sx={{fontSize: 18, color: '#f6c344'}}/>{rating.toFixed(1)}</> : '—'}
                    </Fact>
                    <Fact label="Jugadores">{formatRange(game.min_num_players, game.max_num_players)}</Fact>
                    <Fact label="Duración">{formatRange(game.min_playing_time, game.max_playing_time, ' min')}</Fact>
                </Box>

                <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mb: 2.5}}>
                    <Button variant={owned ? 'contained' : 'text'} onClick={() => toggle('owned')}
                            startIcon={owned ? <CheckIcon/> : <AddIcon/>} sx={owned ? {} : lightButtonSx}>
                        Lo tengo
                    </Button>
                    <Button onClick={() => toggle('liked')} startIcon={liked ? <FavoriteIcon sx={{color: colors.dice[20]}}/> : <FavoriteBorderIcon/>}
                            sx={lightButtonSx}>
                        Me gusta
                    </Button>
                    <Button onClick={(e) => openLibraryMenu(e.currentTarget)} startIcon={<LibraryAddOutlinedIcon/>} sx={lightButtonSx}>
                        Biblioteca
                    </Button>
                </Box>

                {description && (
                    <Box sx={{mb: 1}}>
                        <Typography sx={{color: '#3a4a59', lineHeight: 1.6, fontSize: 14, whiteSpace: 'pre-line',
                            ...(!expanded && longDescription ? {display: '-webkit-box', WebkitLineClamp: 6, WebkitBoxOrient: 'vertical', overflow: 'hidden'} : {})}}>
                            {description}
                        </Typography>
                        {longDescription && (
                            <Button size="small" onClick={() => setExpanded((v) => !v)} sx={{px: 0, mt: 0.5, color: colors.navy}}>
                                {expanded ? 'Leer menos' : 'Leer más'}
                            </Button>
                        )}
                    </Box>
                )}

                <Typography variant="h6" sx={{mt: 2, mb: 1.25}}>Precios en tiendas</Typography>
                {loadingPrices ? (
                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, color: colors.muted, py: 2}}>
                        <CircularProgress size={18}/> Buscando precios…
                    </Box>
                ) : sortedPrices.length === 0 ? (
                    <Typography sx={{color: colors.muted, fontSize: 14}}>No hay precios disponibles.</Typography>
                ) : (
                    <Box sx={{display: 'grid', gap: 1}}>
                        {sortedPrices.map((price, idx) => {
                            const isBest = Number(price.total_price) === best;
                            return (
                                <Box key={idx} component="a" href={price.link} target="_blank" rel="noopener noreferrer"
                                     sx={{display: 'grid', gridTemplateColumns: '1fr auto', gap: '2px 12px', alignItems: 'center',
                                         px: 1.75, py: 1.5, borderRadius: '12px', textDecoration: 'none', color: 'inherit',
                                         backgroundColor: isBest ? '#e9f7ef' : '#f7f9fb', transition: 'background-color .15s',
                                         '&:hover': {backgroundColor: isBest ? '#ddf2e6' : colors.surface}}}>
                                    <Typography noWrap sx={{fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 0.5}}>
                                        {price.store_name}<OpenInNewIcon sx={{fontSize: 14, color: colors.muted}}/>
                                    </Typography>
                                    <Typography sx={{gridRow: 'span 2', fontWeight: 700, fontSize: 18, color: isBest ? colors.win : colors.ink}}>
                                        {money(price.total_price)}
                                    </Typography>
                                    <Typography sx={{color: colors.muted, fontSize: 12, display: 'flex', alignItems: 'center', gap: 0.5}}>
                                        <LocalShippingOutlinedIcon sx={{fontSize: 15}}/>
                                        {Number(price.shipping) > 0 ? `Envío ${money(price.shipping)}` : 'Envío gratis'}
                                        {' · '}{price.stock ? 'En stock' : 'Sin stock'}
                                        {isBest && ' · Mejor precio'}
                                    </Typography>
                                </Box>
                            );
                        })}
                    </Box>
                )}
            </Box>

            <Menu anchorEl={libraryMenu} open={!!libraryMenu} onClose={() => setLibraryMenu(null)}>
                {libraries.length === 0 ? (
                    <MenuItem disabled>No tienes bibliotecas propias</MenuItem>
                ) : libraries.map((lib) => (
                    <MenuItem key={lib.id} onClick={() => addToLibrary(lib)}>
                        <ListItemIcon><BookmarkBorderIcon fontSize="small"/></ListItemIcon>{lib.title}
                    </MenuItem>
                ))}
            </Menu>
        </Drawer>
    );
};

export default GameDetailsDialog;
