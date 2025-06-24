import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import {useEffect, useState} from 'react';
import {Box, Card, CardContent, CircularProgress, Grid, Typography} from '@mui/material';
import api from '../../axiosConfig';

const COLORS = [
    '#4E79A7', // azul
    '#A0CBE8', // azul claro
    '#76B7B2', // verde azulado ✔️
    '#7bc271', // verde intenso
    '#F28E2B', // naranja dorado
    '#E15759', // rojo moderno ✔️
    '#B07AA1', // violeta
    '#FF9DA7', // rosa claro
];

function UserStats({refreshTrigger}) {
    const [playsPerMonth, setPlaysPerMonth] = useState([]);
    const [mostPlayedGames, setMostPlayedGames] = useState([]);
    const [winRate, setWinRate] = useState(null);
    const [loading, setLoading] = useState(true);
    const [mostPlayedWith, setMostPlayedWith] = useState([]);

    useEffect(() => {
        async function fetchStats() {
            try {
                const [monthRes, gamesRes, winRes, coPlayersRes] = await Promise.all([
                    api.get('/play/get_plays_per_month/'),
                    api.get('/play/get_user_most_played_games/'),
                    api.get('/play/get_win_rate/'),
                    api.get('/play/get_most_played_with/'),
                ]);
                setPlaysPerMonth(monthRes.data);
                setMostPlayedGames(gamesRes.data);
                setWinRate(winRes.data.win_rate);
                setMostPlayedWith(coPlayersRes.data);

            } catch (error) {
                console.error("Error cargando estadísticas", error);
            } finally {
                setLoading(false);
            }
        }

        fetchStats();
    }, [refreshTrigger]);

    if (loading) return <CircularProgress/>;

    return (
        <Box
            sx={{
                padding: {xs: 2, md: 4},
                marginTop: 4,
                maxWidth: 1300,
                mx: 'auto'
            }}
        >
            <Typography variant="h5" gutterBottom>Estadísticas de usuario</Typography>

            <Grid container spacing={4} sx={{marginTop: 2}}>
                {/* Fila 1: Mejores puntuaciones y Tasa de victorias */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent sx={{minHeight: 260}}>
                            <Typography variant="h6">Jugadores con los que más juegas</Typography>
                            {mostPlayedWith.length > 0 ? (
                                <ResponsiveContainer width="100%" height={250}>
                                    <PieChart>
                                        <Pie
                                            data={mostPlayedWith}
                                            dataKey="times_played"
                                            nameKey="player_name"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={80}
                                        >
                                            {mostPlayedWith.map((_, index) => (
                                                <Cell key={`cell-${index}`}
                                                      fill={COLORS[index % COLORS.length]}/>
                                            ))}
                                        </Pie>
                                        <Tooltip/>
                                        <Legend verticalAlign="bottom" height={36}/>
                                    </PieChart>
                                </ResponsiveContainer>

                            ) : (
                                <Typography variant="body2">No hay datos disponibles</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>


                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent sx={{minHeight: 260}}>
                            <Typography variant="h6">Tasa de victorias (%)</Typography>
                            {winRate !== null ? (
                                <ResponsiveContainer width="100%" height={250}>
                                    <PieChart>
                                        <Pie
                                            data={[
                                                {name: `Ganadas`, value: winRate},
                                                {name: `Perdidas`, value: 100 - winRate}
                                            ]}
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={80}
                                            //label={({ percent }) => `${(percent * 100).toFixed(0)}%`} // Mostrar porcentaje
                                            dataKey="value"
                                        >
                                            <Cell fill="#76B7B2"/> {/* Rojo para perdidas */}
                                            <Cell
                                                fill="#E15759"/> {/* Verde-azulado para ganadas */}
                                        </Pie>
                                        <Tooltip/>
                                        <Legend verticalAlign="bottom" height={36}/>
                                    </PieChart>
                                </ResponsiveContainer>

                            ) : (
                                <Typography variant="body2">No hay datos disponibles</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Fila 2: Juegos más jugados */}
                <Grid item xs={12}>
                    <Card>
                        <CardContent sx={{minHeight: 400, overflow: 'visible'}}>
                            <Typography variant="h6">Juegos más jugados</Typography>
                            {mostPlayedGames.length > 0 ? (
                                <Box sx={{height: 360}}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={mostPlayedGames}
                                                  margin={{bottom: 60, top: 20}}>
                                            <XAxis
                                                dataKey="boardgame__name"
                                                interval={0}
                                                angle={-45}
                                                textAnchor="end"
                                            />
                                            <YAxis/>
                                            <Tooltip/>
                                            <CartesianGrid stroke="#eee" strokeDasharray="5 5"/>
                                            <Bar dataKey="count">
                                                {mostPlayedGames.map((_, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={COLORS[index % COLORS.length]}
                                                    />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </Box>

                            ) : (
                                <Typography variant="body2">No hay datos disponibles</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Fila 3: Partidas por mes */}
                <Grid item xs={12}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6">Partidas por mes</Typography>
                            {playsPerMonth.length > 0 ? (
                                <ResponsiveContainer width="100%" height={250}>
                                    <LineChart data={playsPerMonth}
                                               margin={{top: 20, bottom: 20, right: 10}}>
                                        <XAxis dataKey="month" tick={{dy: 20}}/>
                                        <YAxis/>
                                        <Tooltip/>
                                        <CartesianGrid stroke="#ccc" strokeDasharray="5 5"/>
                                        <Line type="monotone" dataKey="count" stroke={COLORS[4]}
                                              strokeWidth={3} dot={{r: 4}}/>
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <Typography variant="body2">No hay datos disponibles</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}

export default UserStats;
