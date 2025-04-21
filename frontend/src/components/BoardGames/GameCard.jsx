import React, {useState} from 'react';
import {Badge, Box, Button, Card, CardMedia, IconButton, Typography} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import api from "../../axiosConfig.js";
import {useAuth} from "../../common/AuthContext.jsx";

const GameCard = ({game, height = 300, onViewMore}) => {
    const [owned, setOwned] = useState(false);
    const [liked, setLiked] = useState(false);
    const {user} = useAuth();

    const toggleOwned = () => {
        setOwned(!owned);
    };

    const handleLikeToggle = async () => {
        const newLiked = !liked;
        setLiked(newLiked);

        try {
            const payload = {
                user: user.id,
                boardgame: game.id,
                liked: newLiked,
            };

            console.log('Payload:', payload);

            // Intentamos crear
            await api.post('/user_boardgame/', payload);
        } catch (error) {
            if (error.response?.status === 400 || error.response?.status === 409) {
                try {
                    // Buscar el user_boardgame existente
                    const res = await api.get('/user_boardgame/', {
                        params: {
                            user: user.id,
                            boardgame: game.id,
                        },
                    });

                    const existing = res.data?.[0];
                    if (!existing || !existing.id) throw new Error('No se encontró el user_boardgame');

                    // Actualizamos el like
                    await api.patch(`/user_boardgame/${existing.id}/`, {
                        liked: newLiked,
                    });

                } catch (findOrPatchError) {
                    console.error('Error buscando o actualizando el UserBoardgame:', findOrPatchError);
                    setLiked(!newLiked); // revertir si falla
                }
            } else {
                console.error('Error creando UserBoardGame:', error);
                setLiked(!newLiked); // revertir si falla
            }
        }
    };


    return (
        <Card
            sx={{
                position: 'relative',
                height: height,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                overflow: 'hidden',
                ':hover .hover-content': {
                    opacity: 1,
                    transform: 'translateY(0)',
                },
            }}
        >
            {/* Badge con el tipo de juego */}
            <Badge
                badgeContent={game.type}
                color="primary"
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 120,
                    zIndex: 1,
                    '& .MuiBadge-badge': {
                        fontSize: '1rem',
                        padding: '6px 12px',
                        borderRadius: '3px',
                        boxShadow: '0 0 8px rgba(0, 0, 0, 0.5)',
                        transform: 'scale(1.1)',
                    },
                }}
            />

            {/* Imagen */}
            <CardMedia
                component="img"
                image={game.image}
                alt={game.name}
                sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                }}
            />

            {/* Hover content */}
            <Box
                className="hover-content"
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.85)',
                    color: '#fff',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                    opacity: 0,
                    transform: 'translateY(100%)',
                    transition: 'opacity 0.3s ease, transform 0.3s ease',
                    padding: 1.5,
                }}
            >
                {/* Textos */}
                <Box sx={{mb: 1}}>
                    <Typography variant="h5" sx={{mb: 0.3}}>{game.name}</Typography>
                    <Typography variant="body1" sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        mb: 0.3
                    }}>
                        {parseFloat(game.average_rating).toFixed(1)}
                        <StarIcon sx={{fontSize: 16, color: 'gold', ml: 0.5}}/>
                    </Typography>
                    <Typography variant="body2" sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        mb: 0.3
                    }}>
                        <PeopleAltIcon sx={{fontSize: 18, mr: 1}}/>
                        {game.min_num_players === game.max_num_players
                            ? game.min_num_players
                            : `${game.min_num_players} - ${game.max_num_players}`}
                    </Typography>
                    <Typography variant="body2" sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}>
                        <AccessTimeFilledIcon sx={{fontSize: 18, mr: 1}}/>
                        {game.min_playing_time === game.max_playing_time
                            ? `${game.min_playing_time} minutes`
                            : `${game.min_playing_time} - ${game.max_playing_time} minutes`}
                    </Typography>
                </Box>

                {/* Botones abajo en fila */}
                <Box
                    sx={{
                        mt: 4,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: 2,
                    }}
                >
                    {/* Lo tengo */}
                    <Button
                        variant={owned ? 'contained' : 'outlined'}
                        size="small"
                        color={owned ? 'success' : 'inherit'}
                        onClick={toggleOwned}
                        sx={{
                            textTransform: 'none',
                            borderColor: 'white',
                            color: '#fff',
                            '&:hover': {
                                borderColor: owned ? 'success.main' : '#ccc',
                            },
                        }}
                    >
                        {owned ? 'Lo tengo ✅' : '¡Lo tengo!'}
                    </Button>

                    {/* Me gusta */}
                    <IconButton
                        onClick={handleLikeToggle}
                        sx={{
                            color: liked ? '#f44336' : '#fff',
                            backgroundColor: liked ? 'rgba(255,0,0,0.1)' : 'rgba(255,255,255,0.1)',
                            '&:hover': {
                                backgroundColor: liked ? 'rgba(255,0,0,0.2)' : 'rgba(255,255,255,0.2)',
                            },
                        }}
                    >
                        {liked ? <FavoriteIcon/> : <FavoriteBorderIcon/>}
                    </IconButton>

                    {/* Ver más */}
                    {/*<Button*/}
                    {/*  variant="outlined"*/}
                    {/*  size="small"*/}
                    {/*  endIcon={<InfoIcon />}*/}
                    {/*  onClick={() => onViewMore && onViewMore(game)}*/}
                    {/*  sx={{*/}
                    {/*    textTransform: 'none',*/}
                    {/*    color: 'white',*/}
                    {/*    borderColor: 'white',*/}
                    {/*    '&:hover': {*/}
                    {/*      borderColor: '#ccc',*/}
                    {/*      backgroundColor: 'rgba(255,255,255,0.1)',*/}
                    {/*    },*/}
                    {/*  }}*/}
                    {/*>*/}
                    {/*  Ver más*/}
                    {/*</Button>*/}
                </Box>
            </Box>
        </Card>
    );
};

export default GameCard;
