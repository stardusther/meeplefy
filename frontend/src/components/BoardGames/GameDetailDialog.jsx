import {useEffect, useState} from 'react';
import {
    Avatar,
    Box,
    Button,
    CircularProgress,
    Collapse,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Fade,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    Typography,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

import api from '../../axiosConfig';

const GameDetailsDialog = ({game, open, onClose}) => {
    const [prices, setPrices] = useState([]);
    const [showPrices, setShowPrices] = useState(false);
    const [loadingPrices, setLoadingPrices] = useState(false);

    const handleShowPrices = () => {
        setLoadingPrices(true);
        api.get(`/boardgame/${game.id}/get_boardgame_prices/`)
            .then(res => {
                setPrices(res.data);
                setShowPrices(true);
            })
            .catch(err => {
                console.error('Error al cargar precios:', err);
            })
            .finally(() => {
                setLoadingPrices(false);
            });
    };

    useEffect(() => {
        if (open) {
            // Reset state on dialog open
            setShowPrices(false);
            setPrices([]);
            setLoadingPrices(false);
        }
    }, [open]);

    if (!game) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>{game.name}</DialogTitle>

            <DialogContent dividers>
                {/* Imagen del juego */}
                <Box
                    sx={{
                        mb: 2,
                        borderRadius: 2,
                        overflow: 'hidden',
                        maxHeight: 300,
                        display: 'flex',
                        justifyContent: 'center',
                    }}
                >
                    <img
                        src={game.image}
                        alt={game.name}
                        style={{width: '100%', objectFit: 'cover', maxHeight: 300}}
                    />
                </Box>

                {/* Info general */}
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 3,
                        mb: 2,
                        justifyContent: 'space-evenly',
                        alignItems: 'center',
                    }}
                >
                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                        <StarIcon sx={{color: 'gold'}}/>
                        <Typography variant="body2">
                            {parseFloat(game.average_rating).toFixed(1)}
                        </Typography>
                    </Box>

                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                        <PeopleAltIcon/>
                        <Typography variant="body2">
                            {game.min_num_players} - {game.max_num_players}
                        </Typography>
                    </Box>

                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                        <AccessTimeIcon/>
                        <Typography variant="body2">
                            {game.min_playing_time} - {game.max_playing_time} min
                        </Typography>
                    </Box>
                </Box>

                {/* Descripción */}
                {game.description && (
                    <Typography variant="body2" sx={{mb: 2}}>
                        <strong>Descripción:</strong> {game.description}
                    </Typography>
                )}

                <Divider sx={{my: 2}}/>

                {/* Precios */}
                <Typography variant="h6" gutterBottom>Precios disponibles</Typography>

                {!showPrices && !loadingPrices && (
                    <Box sx={{display: 'flex', justifyContent: 'center', my: 2}}>
                        <Button variant="contained" onClick={handleShowPrices}>
                            Ver precios
                        </Button>
                    </Box>
                )}

                {loadingPrices && (
                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: 1,
                        my: 2
                    }}>
                        <CircularProgress size={24}/>
                        <Typography variant="body2">Cargando precios...</Typography>
                    </Box>
                )}

                <Collapse in={showPrices}>
                    {prices.length > 0 ? (
                        <List dense>
                            {prices.map((price, idx) => {
                                const domain = new URL(price.link).hostname;
                                const faviconUrl = `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;

                                return (
                                    <Fade in={showPrices} timeout={500} key={idx}
                                          style={{transitionDelay: `${idx * 100}ms`}}>
                                        <ListItem
                                            component="a"
                                            href={price.link}
                                            target="_blank"
                                            sx={{
                                                textDecoration: 'none',
                                                borderRadius: 1,
                                                p: 1,
                                                mb: 0.5,
                                                bgcolor: '#fafafa',
                                                '&:hover': {
                                                    bgcolor: '#f0f0f0',
                                                },
                                                display: 'flex',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <ListItemAvatar>
                                                <Avatar src={faviconUrl} alt={price.store_name}/>
                                            </ListItemAvatar>

                                            <ListItemText
                                                primary={
                                                    <Box sx={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center'
                                                    }}>
                                                        <Typography variant="subtitle2"
                                                                    sx={{color: 'text.primary'}}>
                                                            {price.store_name}
                                                        </Typography>
                                                        <Typography variant="subtitle1"
                                                                    sx={{color: 'text.primary'}}
                                                                    fontWeight="bold">
                                                            {price.total_price} €
                                                        </Typography>
                                                    </Box>
                                                }
                                                secondary={
                                                    <Typography variant="body2"
                                                                sx={{color: 'text.secondary'}}>
                                                        🚚
                                                        Envío: {price.shipping} € &nbsp;|&nbsp; {price.stock ? '✅ En stock' : '❌ Sin stock'}
                                                    </Typography>
                                                }
                                            />
                                        </ListItem>
                                    </Fade>
                                );
                            })}

                        </List>
                    ) : (
                        <Typography variant="body2">No hay precios disponibles.</Typography>
                    )}
                </Collapse>

            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} color="primary">
                    Cerrar
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default GameDetailsDialog;
