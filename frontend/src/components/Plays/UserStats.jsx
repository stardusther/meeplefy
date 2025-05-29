import {
    BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import {useEffect, useState} from 'react';
import {Box, Typography, CircularProgress} from '@mui/material';
import api from '../../axiosConfig';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28DFF', '#FF5C8D'];

function UserStats() {
    const [playsPerMonth, setPlaysPerMonth] = useState([]);
    const [mostPlayedGames, setMostPlayedGames] = useState([]);
    const [winRate, setWinRate] = useState(null);
    const [bestScores, setBestScores] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const [monthRes, gamesRes, winRes, scoresRes] = await Promise.all([
                    api.get('/play/get_plays_per_month/'),
                    api.get('/play/get_most_played_games/'),
                    api.get('/play/get_win_rate/'),
                    api.get('/play/get_plays_per_month/'),

                ]);
                setPlaysPerMonth(monthRes.data);
                setMostPlayedGames(gamesRes.data);
                setWinRate(winRes.data.win_rate);
                setBestScores(scoresRes.data);
            } catch (error) {
                console.error("Error cargando estadísticas", error);
            } finally {
                setLoading(false);
            }
        }

        fetchStats();
    }, []);

    if (loading) return <CircularProgress/>;

    return (
        <Box sx={{padding: 4}}>
            <Typography variant="h5" gutterBottom>Estadísticas de usuario</Typography>

            <Box sx={{marginY: 4}}>
                <Typography variant="h6">Partidas por mes</Typography>
                <LineChart width={600} height={300} data={playsPerMonth}>
                    <XAxis dataKey="month"/>
                    <YAxis/>
                    <Tooltip/>
                    <CartesianGrid stroke="#eee" strokeDasharray="5 5"/>
                    <Line type="monotone" dataKey="count" stroke="#8884d8"/>
                </LineChart>
            </Box>

            <Box sx={{marginY: 4}}>
                <Typography variant="h6">Juegos más jugados</Typography>
                <BarChart width={600} height={300} data={mostPlayedGames}>
                    <XAxis dataKey="boardgame__name"/>
                    <YAxis/>
                    <Tooltip/>
                    <Bar dataKey="count" fill="#82ca9d"/>
                </BarChart>
            </Box>

            <Box sx={{marginY: 4}}>
                <Typography variant="h6">Tasa de victorias</Typography>
                <PieChart width={400} height={250}>
                    <Pie
                        data={[
                            {name: 'Ganadas', value: winRate},
                            {name: 'Perdidas', value: 100 - winRate}
                        ]}
                        cx="50%" cy="50%" outerRadius={80}
                        label
                        dataKey="value"
                    >
                        {COLORS.map((color, index) => (
                            <Cell key={`cell-${index}`} fill={color}/>
                        ))}
                    </Pie>
                    <Tooltip/>
                </PieChart>
            </Box>

            <Box sx={{marginY: 4}}>
                <Typography variant="h6">Mejores puntuaciones por juego</Typography>
                <BarChart width={600} height={300} data={bestScores}>
                    <XAxis dataKey="play__boardgame__name"/>
                    <YAxis/>
                    <Tooltip/>
                    <Bar dataKey="best_score" fill="#ff7300"/>
                </BarChart>
            </Box>
        </Box>
    );
}

export default UserStats;
