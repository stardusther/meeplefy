import {useState} from 'react';
import {Badge, Box, Button, Card, CardMedia, IconButton, Typography} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import api from "../../axiosConfig.js";
import {useAuth} from "../../common/AuthContext.jsx";

const GameCard = ({game, height = 300, onViewMore}) => {
    const [owned, setOwned] = useState(game.status === 'owned');
    const [liked, setLiked] = useState(game.liked);
    const {user} = useAuth();


    const handleLikeToggle = async () => {
        const newLiked = !liked;
        setLiked(newLiked);

        const payload = {
            user: user.id,
            boardgame: game.id,
            liked: newLiked,
        };

        try {
            // Get the user_boardgame ID if it exists
            const res = await api.get(`/user_boardgame/?user=${user.id}&boardgame=${game.id}`);
            const userBoardgame = res.data.results[0];
            console.log(res.data.results[0]);
            if (!userBoardgame) {
                await api.post('/user_boardgame/', payload);
            } else {
                await api.patch(`/user_boardgame/${userBoardgame.id}/`, {liked: newLiked});
            }
        } catch (error) {
            console.error('Error al guardar like:', error);
            setLiked(!newLiked);
        }
    };

    // 3. Owned toggle (crea o actualiza)
    const handleOwnedToggle = async () => {
        const newOwned = !owned;
        setOwned(newOwned);

        const payload = {
            user: user.id,
            boardgame: game.id,
            status: newOwned ? 'owned' : null,
        };

        try {
            // Get the user_boardgame ID if it exists
            const res = await api.get(`/user_boardgame/?user=${user.id}&boardgame=${game.id}`);
            const userBoardgame = res.data.results[0];
            if (!userBoardgame) {
                await api.post('/user_boardgame/', payload);
            } else {
                await api.patch(`/user_boardgame/${userBoardgame.id}/`, {
                    status: newOwned ? 'owned' : null,
                });
            }
        } catch (error) {
            console.error('Error al guardar owned:', error);
            setOwned(!newOwned);
        }
    };

    return (
        <Card
            sx={{
                position: 'relative',
                height: height,
                // maxWidth: 400,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                overflow: 'hidden',
                ':hover .hover-content': {
                    opacity: 1,
                    visibility: 'visible',
                },
                ':hover .hover-content .hover-inner': {
                    transform: 'translateY(0%)',
                },


            }}
        >
            {/* Badge */}
            <Badge
                badgeContent={game.type}
                color="primary"
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 120,
                    zIndex: 10,
                    '& .MuiBadge-badge': {
                        fontSize: '1rem',
                        padding: '12px 12px',
                        borderRadius: '3px',
                        boxShadow: '0 0 8px rgba(0, 0, 0, 0.5)',
                        transform: 'scale(1.1)',
                        color: 'white',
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
                    zIndex: 0, // make sure it's behind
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
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                    opacity: 0,
                    visibility: 'hidden',
                    transition: 'opacity 0.3s ease, visibility 0.3s ease',
                    willChange: 'opacity, visibility',
                    zIndex: 1,
                    pointerEvents: 'auto',
                    overflow: 'hidden', // needed!
                }}
            >
                <Box
                    className="hover-inner"
                    sx={{
                        transform: 'translateY(100%)',
                        transition: 'transform 0.4s ease',
                        willChange: 'transform',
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
                        mt: 1,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: 2,
                    }}
                >
                    <Button
                        variant={owned ? 'contained' : 'outlined'}
                        size="small"
                        color={owned ? 'success' : 'inherit'}
                        onClick={handleOwnedToggle}
                        sx={{
                            textTransform: 'none',
                            borderColor: 'white',
                            color: '#fff',
                            '&:hover': {
                                borderColor: owned ? 'success.main' : '#ccc',
                            },
                        }}
                    >
                        ¡Lo tengo!
                    </Button>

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
                    <Button
                        variant="filled"
                        size="small"
                        onClick={() => onViewMore && onViewMore(game)}
                        sx={{
                            textTransform: 'none',
                            color: 'white',
                            borderColor: 'white',
                            '&:hover': {
                                borderColor: '#ccc',
                                backgroundColor: 'rgba(255,255,255,0.1)',
                            },
                        }}
                    >
                        Ver más
                    </Button>
                </Box>
            </Box>
            </Box>
        </Card>
    );
};

export default GameCard;
