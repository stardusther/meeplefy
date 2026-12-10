import {useState} from 'react';
import {Box, Button, Typography} from '@mui/material';
import GameCard from "./GameCard.jsx";
import GameDetailsDialog from "./GameDetailDialog.jsx";
import {colors} from '../../themes/theme.js';

export const gameGridSx = {
    display: 'grid',
    gap: 2,
    gridTemplateColumns: {xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)', lg: 'repeat(5, 1fr)'},
};

// A titled section of game cards. Shows two rows and a button to see the rest.
const GameSection = ({title, subtitle, games, initialCount = 10, empty}) => {
    const [selectedGame, setSelectedGame] = useState(null);
    const [expanded, setExpanded] = useState(false);
    const shown = expanded ? games : games.slice(0, initialCount);

    return (
        <Box component="section" sx={{mt: 3.5}}>
            <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, mb: 1.5}}>
                <Typography variant="h5" component="h2">{title}</Typography>
                {subtitle && <Typography sx={{color: colors.subtle, fontSize: 13}}>{subtitle}</Typography>}
            </Box>

            {games.length === 0 ? (
                empty || <Typography sx={{color: colors.subtle, fontSize: 14}}>No hay juegos que mostrar.</Typography>
            ) : (
                <Box sx={gameGridSx}>
                    {shown.map((game) => <GameCard key={game.id} game={game} onViewMore={setSelectedGame}/>)}
                </Box>
            )}

            {games.length > initialCount && (
                <Box sx={{textAlign: 'center', mt: 2}}>
                    <Button onClick={() => setExpanded((v) => !v)}
                            sx={{backgroundColor: 'rgba(255,255,255,.6)', color: colors.ink, '&:hover': {backgroundColor: '#fff'}}}>
                        {expanded ? 'Ver menos' : `Ver los ${games.length}`}
                    </Button>
                </Box>
            )}

            <GameDetailsDialog game={selectedGame} open={!!selectedGame} onClose={() => setSelectedGame(null)}/>
        </Box>
    );
};

export default GameSection;
