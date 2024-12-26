import React from 'react';
import { Card, CardMedia, CardContent, Typography, Box, Badge } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';

const GameCard = ({ game }) => {
  return (
    <Card
      sx={{
        position: 'relative',
        height: 300, // Altura fija para todas las tarjetas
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
          position: 'relative',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          color: '#fff',
          padding: 2,
          textAlign: 'center',
          opacity: 0,
          transform: 'translateY(100%)',
          transition: 'opacity 0.3s ease, transform 0.3s ease',
        }}
      >
        <Typography variant="h6">{game.name}</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
          {Array.from({ length: game.stars }).map((_, i) => (
            <StarIcon key={i} sx={{ fontSize: 16, color: 'gold' }} />
          ))}
        </Box>
      </Box>
    </Card>
  );
};

export default GameCard;
