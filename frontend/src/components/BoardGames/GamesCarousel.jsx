import {useState} from 'react';
import {Box, IconButton, Typography} from '@mui/material';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import GameCard from "./GameCard.jsx";
import GameDetailsDialog from "./GameDetailDialog.jsx";

const GameCarousel = ({title, games, visibleCards = 3}) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedGame, setSelectedGame] = useState(null);

    const totalCards = games.length;
    const enableScroll = games.length > visibleCards;
    const maxIndex = totalCards - visibleCards;

    const handleViewMore = (game) => {
        setSelectedGame(game);
    };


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
        <>
            <Box sx={{p: 4, maxWidth: '100%', overflow: 'hidden', margin: '0 auto'}}>
                {/* Título del Carrusel */}
                <Typography variant="h4" gutterBottom>
                    {title}
                </Typography>

                {/* Contenedor del carrusel */}
                <Box sx={{position: 'relative', overflow: 'hidden'}}>
                    {/* Flecha Izquierda */}
                    {enableScroll && (
                        <IconButton
                            onClick={() => scroll('left')}
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                left: '20px', // Aseguramos un margen desde el borde izquierdo
                                zIndex: 1,
                                transform: 'translate(0, -50%)', // Centrado más preciso
                                backgroundColor: 'rgba(0,0,0,0.5)',
                                color: '#fff',
                                '&:hover': {backgroundColor: 'rgba(0,0,0,0.7)'},
                            }}
                        >
                            <ArrowBackIosIcon/>
                        </IconButton>
                    )}

                    {/* Contenido del carrusel */}
                    <Box
                        sx={{
                            display: 'flex',
                            transition: 'transform 0.5s ease',
                            transform: enableScroll
                                ? `translateX(-${(100 / visibleCards) * currentIndex}%)`
                                : 'translateX(0)',
                        }}
                    >
                        {games.map((game, index) => (
                            <Box
                                key={game.id || index}
                                sx={{
                                    flex: `0 0 calc(100% / ${Math.min(visibleCards, games.length)})`,
                                    maxWidth: `calc(100% / ${Math.min(visibleCards, games.length)})`,
                                    p: 1,
                                }}
                            >
                                <GameCard game={game} height={300} onViewMore={handleViewMore}
                                          key={selectedGame?.id === game.id && selectedGame === null ? `${game.id}-refresh` : game.id}/>
                            </Box>
                        ))}
                    </Box>

                    {/* Flecha Derecha */}
                    {enableScroll && (
                        <IconButton
                            onClick={() => scroll('right')}
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                right: '20px', // Aseguramos un margen desde el borde derecho
                                zIndex: 1,
                                transform: 'translate(0, -50%)', // Centrado más preciso
                                backgroundColor: 'rgba(0,0,0,0.5)',
                                color: '#fff',
                                '&:hover': {backgroundColor: 'rgba(0,0,0,0.7)'},
                            }}
                        >
                            <ArrowForwardIosIcon/>
                        </IconButton>
                    )}
                </Box>
            </Box>

            {/* Dialog de Detalles del Juego */}
            <GameDetailsDialog
                game={selectedGame}
                open={!!selectedGame}
                onClose={() => setSelectedGame(null)}
            />
        </>

    );
};

export default GameCarousel;
