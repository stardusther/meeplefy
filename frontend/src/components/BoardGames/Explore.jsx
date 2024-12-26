import React, { useEffect, useState } from 'react';
import api from "../../axiosConfig.js";
import { Box, Typography, Grid, Card, CardContent, CardMedia } from '@mui/material';

import GameCard from './GameCard';

const ExplorePage = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Llamada al backend
    const fetchGames = async () => {
      try {
        const response = await api.get('/boardgame/get_most_played_games');
        setGames(response.data); // Asegúrate de que el backend devuelva un array de juegos
      } catch (err) {
        setError('Error fetching games');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchGames();
  }, []);

  if (loading) {
    return <Typography variant="h6">Loading games...</Typography>;
  }

  if (error) {
    return <Typography variant="h6" color="error">{error}</Typography>;
  }

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        Most Played Board Games
      </Typography>
      <Grid container spacing={2}>
        {games.map((game) => (
          <Grid item xs={12} sm={6} md={4} key={game.id}>
            <GameCard game={game} /> {/* Usa el componente GameCard */}
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ExplorePage;
