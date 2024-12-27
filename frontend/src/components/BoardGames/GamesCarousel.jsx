import { useRef } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import GameCard from "./GameCard.jsx";

const GameCarousel = ({ title, games, visibleCards = 3 }) => {
  const carouselRef = useRef(null);

  // Función para desplazar el carrusel
  const scroll = (direction) => {
    if (carouselRef.current) {
      const { scrollLeft, clientWidth, scrollWidth } = carouselRef.current;
      const singleCardWidth = clientWidth / visibleCards;

      let newScrollPosition =
        direction === 'left' ? scrollLeft - singleCardWidth : scrollLeft + singleCardWidth;

      // Si llegamos al final, volvemos al inicio
      if (newScrollPosition <= 0) {
        newScrollPosition = scrollWidth - clientWidth; // Ir al final
      } else if (newScrollPosition + clientWidth >= scrollWidth) {
        newScrollPosition = 0; // Volver al inicio
      }

      carouselRef.current.scrollTo({ left: newScrollPosition, behavior: 'smooth' });
    }
  };

  return (
    <Box sx={{ p: 4, maxWidth: '100%', overflow: 'hidden', margin: '0 auto' }}>
      {/* Título del Carrusel */}
      <Typography variant="h4" gutterBottom>
        {title}
      </Typography>

      {/* Contenedor del carrusel */}
      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
        {/* Flecha Izquierda */}
        <IconButton
          onClick={() => scroll('left')}
          sx={{
            position: 'absolute',
            top: '50%',
            left: 0,
            zIndex: 1,
            transform: 'translateY(-50%)',
            backgroundColor: 'rgba(0,0,0,0.5)',
            color: '#fff',
            '&:hover': { backgroundColor: 'rgba(0,0,0,0.7)' },
          }}
        >
          <ArrowBackIosIcon />
        </IconButton>

        {/* Contenido del carrusel */}
        <Box
          ref={carouselRef}
          sx={{
            display: 'flex',
            overflowX: 'auto',
            scrollBehavior: 'smooth',
            maxWidth: '100%',
            '&::-webkit-scrollbar': { display: 'none' }, // Ocultar barra de desplazamiento
          }}
        >
          {games.map((game) => (
            <Box
              key={game.id}
              sx={{
                flex: `0 0 calc(100% / ${visibleCards})`, // Ajusta el ancho según la cantidad visible
                maxWidth: `calc(100% / ${visibleCards})`,
                p: 1,
              }}
            >
              <GameCard game={game} height={300} />
            </Box>
          ))}
        </Box>

        {/* Flecha Derecha */}
        <IconButton
          onClick={() => scroll('right')}
          sx={{
            position: 'absolute',
            top: '50%',
            right: 0,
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
    </Box>
  );
};

export default GameCarousel;
