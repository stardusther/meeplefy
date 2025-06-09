import {useEffect, useState} from 'react';
import api from "../../axiosConfig.js";
import {Box, Typography, Button, CircularProgress, TextField} from '@mui/material';

import GameCarousel from "./GamesCarousel";

const ExplorePage = () => {
  const [trendingGames, setTrendingGames] = useState([]);
  const [userGames, setUserGames] = useState([]);
  const [newGames, setNewGames] = useState([]);
  const [randomGames, setRandomGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userGamesLoading, setUserGamesLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasRequestedRecommendations, setHasRequestedRecommendations] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const handleSearchChange = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.trim().length >= 2) {
      setSearching(true);
      try {
        const response = await api.get(`/boardgame/?search=${encodeURIComponent(query)}`);
        setSearchResults(response.data.results);
      } catch (err) {
        console.error("Error searching games", err);
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    } else {
      setSearchResults(null); // Volvemos a null si el input queda vacío o menor de 2 caracteres
    }
  };



  useEffect(() => {
    const fetchTrendingGames = async () => {
      try {
        const response = await api.get('/boardgame/get_most_played_games');
        setTrendingGames(response.data.results);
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
        setNewGames(response.data.results);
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
        setRandomGames(response.data.results);
      } catch (err) {
        setError('Error fetching random games');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingGames();
    fetchLatestGames();
    fetchSerendipityGames();
  }, []);

  const handleFetchUserGames = async () => {
    setUserGamesLoading(true);
    setHasRequestedRecommendations(true);
    try {
      const response = await api.get('/boardgame/get_user_recommended_games');
      setUserGames(response.data || []);
    } catch (err) {
      setError('Error fetching user recommended games');
      console.error(err);
    } finally {
      setUserGamesLoading(false);
    }
  };

  if (loading) {
    return <Typography variant="h6">Loading games...</Typography>;
  }

  if (error) {
    return <Typography variant="h6" color="error">{error}</Typography>;
  }

  return (
      <>
        <Box sx={{p: 4, textAlign: 'center'}}>
          <TextField
              placeholder="Buscar juegos"
              variant="standard" // o 'outlined' si prefieres
              fullWidth
              value={searchQuery}
              onChange={handleSearchChange}
              InputProps={{
                disableUnderline: true,
                sx: {
                  backgroundColor: 'white',
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  boxShadow: 1,
                }
              }}
              sx={{
                mb: 4,
              }}
          />


          {searching && <CircularProgress sx={{mb: 2}}/>}
          {searchResults?.length > 0 && (
              <GameCarousel title={`Resultados de "${searchQuery}"`} games={searchResults}
                            visibleCards={4}/>
          )}

        </Box>

        <GameCarousel title="Populares hoy" games={trendingGames} visibleCards={4}/>
        <GameCarousel title="Serendipia" games={newGames} visibleCards={4}/>
        <GameCarousel title="Juegos publicados este año" games={randomGames} visibleCards={4}/>

        <Box sx={{p: 4, textAlign: 'center'}}>
          {userGamesLoading ? null : userGames.length > 0 ? (
            <GameCarousel title="Nuestra selección para ti" games={userGames} visibleCards={4}/>
          ) : hasRequestedRecommendations ? (
            <>
              <Typography variant="h6" gutterBottom>
                Aún no podemos recomendarte juegos 😔
              </Typography>
              <Typography variant="body1">
                Marca más juegos como favoritos o indícanos cuáles te gustan para mejorar tus
                recomendaciones.
              </Typography>
            </>
          ) : (
            <Typography variant="h6" gutterBottom>
              ¿Buscando algo nuevo?
            </Typography>
          )}

            {userGamesLoading ? (
                <CircularProgress sx={{mt: 2}}/>
            ) : (
                <Button variant="contained" onClick={handleFetchUserGames}>
                    ¡Recomiéndame algo!
                </Button>
            )}
        </Box>
      </>
  );
};

export default ExplorePage;
