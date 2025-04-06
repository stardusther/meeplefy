import {Box, Card, CardContent, CardMedia, Typography} from "@mui/material";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";

const GameCard = ({game, onClick}) => {
    return (
        <Card
            sx={{
                position: 'relative',
                height: 300,
                cursor: 'pointer',
                overflow: 'hidden',
            }}
            onClick={() => onClick(game.id)}
        >
            {/* Imagen del juego */}
            <CardMedia
                component="img"
                image={game.boardgame_data.image}
                alt={game.boardgame_data.name}
                sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                }}
            />

            {/* Badge: número de jugadores */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    color: 'white',
                    padding: '4px 10px',
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    fontSize: 12,
                }}
            >
                <PeopleAltIcon sx={{fontSize: 16}}/>
                {game.number_of_players} jugadores
            </Box>

            {/* Badge: fecha */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    color: 'white',
                    padding: '4px 10px',
                    borderRadius: 2,
                    fontSize: 12,
                }}
            >
                {new Date(game.date).toLocaleDateString()}
            </Box>

            {/* Nombre del juego */}
            <CardContent
                sx={{
                    position: 'absolute',
                    bottom: 0,
                    width: '100%',
                    background: 'rgba(0,0,0,0.6)',
                    color: 'white',
                    padding: 1.5,
                }}
            >
                <Typography variant="subtitle1" sx={{fontWeight: 500}}>
                    {game.boardgame_data.name}
                </Typography>
            </CardContent>
        </Card>
    );
};

export default GameCard;
