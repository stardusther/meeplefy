import React from 'react';
import {Card, CardMedia, CardContent, Typography, Box, Badge} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';

const GameCard = ({game, height}) => {
    return (
        <Card
            sx={{
                position: 'relative',
                height: height, // Altura fija para todas las tarjetas
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                overflow: 'hidden',
                ':hover .hover-content': {
                    opacity: 1, // Mostrar contenido al hacer hover
                    transform: 'translateY(0)',
                },
            }}
        >
            {/* Badge con el tipo de juego */}
            <Badge
                badgeContent={game.type} // Tipo de juego (e.g., "Base Game", "Expansion")
                color="primary"
                sx={{
                    position: 'absolute',
                    top: 10,
                    left: 37,
                    zIndex: 1,
                    '& .MuiBadge-badge': {
                        fontSize: '0.75rem',
                        padding: '0 6px',
                        borderRadius: '4px', // Esquinas redondeadas
                        boxShadow: '0 0 6px rgba(0, 0, 0, 0.5)', // Sombra
                    },
                }}
            />

            {/* Imagen del juego */}
            <CardMedia
                component="img"
                image={game.image} // URL de la imagen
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

            {/* Contenido que aparece al hacer hover */}
            <Box
                className="hover-content"
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    color: '#fff',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                    opacity: 0,
                    transform: 'translateY(100%)',
                    transition: 'opacity 0.3s ease, transform 0.3s ease',
                    padding: 2,
                }}
            >
                <Typography variant="h5" sx={{mb: 1}}>
                    {game.name}
                </Typography>

                {/*Stars*/}
                <Typography variant="body1" sx={{display: 'flex', alignItems: 'center', mb: 1}}>
                    {parseFloat(game.average_rating).toFixed(1)} <StarIcon
                    sx={{fontSize: 16, color: 'gold', ml: 0.5}}/>
                </Typography>

                {/*Players*/}
                <Typography variant="body2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                  <PeopleAltIcon sx={{ fontSize: 18, mr: 1, verticalAlign: 'middle' }} /> {/* Ícono de jugadores */}
                  {game.min_num_players === game.max_num_players
                    ? game.min_num_players
                    : `${game.min_num_players} - ${game.max_num_players}`}
                </Typography>

                {/*Playing time*/}
                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
                  <AccessTimeFilledIcon sx={{ fontSize: 18, mr: 1, verticalAlign: 'middle' }} /> {/* Ícono de tiempo */}
                  {game.min_playing_time === game.max_playing_time
                    ? `${game.min_playing_time} minutes`
                    : `${game.min_playing_time} - ${game.max_playing_time} minutes`}
                </Typography>
            </Box>
        </Card>
    );
};

export default GameCard;
