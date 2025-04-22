import { useState } from 'react';
import { Box, Typography, IconButton, Button } from '@mui/material';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import AddIcon from '@mui/icons-material/Add';
import GameCard from './GameCard';

const LatestGamesCarousel = ({ latestGames = [], visibleCards = 4, fetchGameDetails, setOpenAddDialog }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const totalCards = latestGames.length;
  const maxIndex = Math.max(0, totalCards - visibleCards);

  const scroll = (direction) => {
    let newIndex = currentIndex;

    if (direction === 'left') {
      newIndex = currentIndex === 0 ? maxIndex : currentIndex - 1;
    } else {
      newIndex = currentIndex === maxIndex ? 0 : currentIndex + 1;
    }

    setCurrentIndex(newIndex);
  };

  return (
    <Box sx={{ mt: 4 }}>
      {/* Título y botón */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">Últimas partidas</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => {
            setOpenAddDialog(true); // Asegúrate de hacer setSelectedGame(null) justo antes de esto en el padre
          }}
        >
          Añadir Partida
        </Button>
      </Box>

      {/* Si no hay partidas */}
      {latestGames.length === 0 ? (
        <Typography variant="body1" sx={{ textAlign: 'center', mt: 3 }}>
          No hay partidas registradas aún. ¡Juega una y vuelve más tarde!
        </Typography>
      ) : (
        <Box sx={{ position: 'relative', overflow: 'hidden' }}>
          {/* Flecha izquierda */}
          <IconButton
            onClick={() => scroll('left')}
            sx={{
              position: 'absolute',
              top: '50%',
              left: '10px',
              zIndex: 1,
              transform: 'translateY(-50%)',
              backgroundColor: 'rgba(0,0,0,0.5)',
              color: '#fff',
              '&:hover': { backgroundColor: 'rgba(0,0,0,0.7)' },
            }}
          >
            <ArrowBackIosIcon />
          </IconButton>

          {/* Carrusel */}
          <Box
            sx={{
              display: 'flex',
              transition: 'transform 0.5s ease',
              transform: `translateX(-${(100 / visibleCards) * currentIndex}%)`,
            }}
          >
            {latestGames.map((game, index) => (
              <Box
                key={game.id || index}
                sx={{
                  flex: `0 0 calc(100% / ${visibleCards})`,
                  maxWidth: `calc(100% / ${visibleCards})`,
                  p: 1,
                }}
              >
                <GameCard game={game} onClick={() => fetchGameDetails(game.id)} height={300} />
              </Box>
            ))}
          </Box>

          {/* Flecha derecha */}
          <IconButton
            onClick={() => scroll('right')}
            sx={{
              position: 'absolute',
              top: '50%',
              right: '10px',
              zIndex: 1,
              transform: 'translateY(-50%)',
              backgroundColor: 'rgba(0,0,0,0.5)',
              color: '#fff',
              '&:hover': { backgroundColor: 'rgba(0,0,0,0.7)' },
            }}
          >
            <ArrowForwardIosIcon />
          </IconButton>
        </Box>
      )}
    </Box>
  );
};

export default LatestGamesCarousel;
