import {useEffect, useState} from 'react';
import api from "../../axiosConfig.js";
import { Box, Typography, Grid, Card, CardContent, CardMedia } from '@mui/material';

import GameCarousel from "./GamesCarousel";

const ExplorePage = () => {
  const [trendingGames, setTrendingGames] = useState([]);
  const [userGames, setUserGames] = useState([]);
  const [newGames, setNewGames] = useState([]);
  const [randomGames, setRandomGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Llamada al backend
    const fetchTrendingGames = async () => {
      try {
        const response = await api.get('/boardgame/get_most_played_games');
        setTrendingGames(response.data.results); // Asegúrate de que el backend devuelva un array de juegos
      } catch (err) {
        setError('Error fetching popular games');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchLatestGames = async () => {
      try {
        const response = await api.get('/boardgame/get_newly_added_games');
        setNewGames(response.data.results); // Asegúrate de que el backend devuelva un array de juegos
      } catch (err) {
        setError('Error fetching latest games');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchSerendipityGames = async () => {
      try {
        const response = await api.get('/boardgame/get_random_games');
        setRandomGames(response.data.results); // Asegúrate de que el backend devuelva un array de juegos
      } catch (err) {
        setError('Error fetching latest games');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchUserGames = async () => {
      try {
        const response = await api.get('/boardgame/get_user_recommended_games');
        setUserGames(response.data || []); // Array de juegos
      } catch (err) {
        setError('Error fetching user recommended games');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingGames();
    fetchLatestGames();
    fetchSerendipityGames();
    fetchUserGames();
  }, []);

  if (loading) {
    return <Typography variant="h6">Loading games...</Typography>;
  }

  if (error) {
    return <Typography variant="h6" color="error">{error}</Typography>;
  }

  return (
      <>
        <GameCarousel title="Populares hoy" games={trendingGames} visibleCards={4} />
        <GameCarousel title="Serendipia" games={newGames} visibleCards={4} />
        <GameCarousel title="Juegos publicados este año" games={randomGames} visibleCards={4} />
        {userGames.length > 0 ? (
            <GameCarousel title="Nuestra selección para ti" games={userGames} visibleCards={4}/>
        ) : (
            <Box sx={{p: 4, textAlign: 'center'}}>
              <Typography variant="h6" gutterBottom>
                Aún no podemos recomendarte juegos 😔
              </Typography>
              <Typography variant="body1">
                Marca más juegos como favoritos o indícanos cuáles te gustan para mejorar tus
                recomendaciones.
              </Typography>
            </Box>
        )}
      </>
  );
};

export default ExplorePage;
