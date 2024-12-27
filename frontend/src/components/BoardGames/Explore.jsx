import React, { useEffect, useState } from 'react';
import api from "../../axiosConfig.js";
import { Box, Typography, Grid, Card, CardContent, CardMedia } from '@mui/material';

import GameCarousel from "./GamesCarousel";

const ExplorePage = () => {
  const [trendingGames, setTrendingGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Llamada al backend
    const fetchGames = async () => {
      try {
        const response = await api.get('/boardgame/get_most_played_games');
        setTrendingGames(response.data); // Asegúrate de que el backend devuelva un array de juegos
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
              <GameCarousel title="Juegos en tendencia" games={trendingGames} visibleCards={3} />


  );
};

export default ExplorePage;
