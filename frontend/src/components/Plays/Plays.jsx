import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import api from "../../axiosConfig";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";

const Plays = () => {
  const [metrics, setMetrics] = useState({
    gamesPlayed: 0,
    gamesWon: 0,
    bestScore: 0,
  });
  const [latestGames, setLatestGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchMetrics();
    fetchLatestGames();
  }, []);

  const fetchMetrics = async () => {
    try {
      const [playedRes, wonRes, bestRes] = await Promise.all([
        api.get("/play/get_games_played/"),
        api.get("/play/get_games_won/"),
        api.get("/play/get_best_score/"),
      ]);
      setMetrics({
        gamesPlayed: playedRes.data,
        gamesWon: wonRes.data,
        bestScore: bestRes.data,
      });
    } catch (error) {
      console.error("Error fetching metrics:", error);
    }
  };

  const fetchLatestGames = async () => {
    try {
      const response = await api.get("/play/get_latest_games/");
      setLatestGames(response.data);
    } catch (error) {
      console.error("Error fetching latest games:", error);
    }
  };

  const fetchGameDetails = async (gameId) => {
    try {
      const response = await api.get(`/play/${gameId}/`);
      setSelectedGame(response.data);
      setOpenDialog(true);
    } catch (error) {
      console.error("Error fetching game details:", error);
    }
  };

  const handlePrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? latestGames.length - 1 : prevIndex - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex === latestGames.length - 1 ? 0 : prevIndex + 1));
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Métricas */}
      <Grid container spacing={2} justifyContent="center">
        <Grid item xs={12} sm={4}>
          <Card sx={{ textAlign: "center", p: 2, minHeight: 135, flexGrow: 1, display: "flex", alignItems: "top", justifyContent: "top", flexDirection: 'column' }}>
            <Typography variant="h6" sx={{marginBottom: 1}}>Partidas jugadas</Typography>
            <Typography variant="h1">{metrics.gamesPlayed}</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ textAlign: "center", p: 2, minHeight: 135, flexGrow: 1, display: "flex", alignItems: "top", justifyContent: "top", flexDirection: 'column' }}>
                  <Typography variant="h6" sx={{marginBottom: 1}}>Partidas ganadas</Typography>
                 <Typography variant="h1">{metrics.gamesWon}</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ textAlign: "center", minHeight: 135, flexGrow: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: 'column' }}>
             <Typography variant="h6">Mejor puntuación</Typography>
                <Typography variant="h1">{metrics.bestScore}</Typography>
                <span>pts</span>
          </Card>
        </Grid>
      </Grid>

      {/* Últimas partidas */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Últimas partidas
        </Typography>

        <Box display="flex" alignItems="center">
          <ArrowBackIosIcon sx={{ cursor: "pointer" }} onClick={handlePrev} />
          <Grid container spacing={2} justifyContent="center">
            {latestGames.slice(currentIndex, currentIndex + 4).map((game) => (
              <Grid item key={game.id} xs={12} sm={6} md={3}>
                <Card
                  sx={{ cursor: "pointer", position: "relative" }}
                  onClick={() => fetchGameDetails(game.id)}
                >
                  <CardMedia
                    component="img"
                    height="140"
                    image={game.boardgame.cover_image}
                    alt={game.boardgame.name}
                  />
                  <CardContent>
                    <Typography variant="body2">👥 {game.number_of_players} jugadores</Typography>
                    <Typography variant="body2">📅 {new Date(game.date).toLocaleDateString()}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          <ArrowForwardIosIcon sx={{ cursor: "pointer" }} onClick={handleNext} />
        </Box>
      </Box>

      {/* Diálogo de detalles de la partida */}
      {selectedGame && (
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle>Detalles de la partida</DialogTitle>
          <DialogContent>
            <Typography variant="h6">{selectedGame.boardgame.name}</Typography>
            <Typography variant="body1">📅 {new Date(selectedGame.date).toLocaleString()}</Typography>
            <Typography variant="body1">🏆 Ganador: {selectedGame.winner?.player_name || "N/A"}</Typography>

            <TableContainer component={Paper} sx={{ mt: 2 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Jugador</strong></TableCell>
                    <TableCell><strong>Puntuación Total</strong></TableCell>
                    <TableCell><strong>Rondas</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedGame.player_scores.map((player) => (
                    <TableRow key={player.player_name}>
                      <TableCell>{player.player_name}</TableCell>
                      <TableCell>{player.total_score}</TableCell>
                      <TableCell>{player.round_scores.length}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cerrar</Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

export default Plays;
