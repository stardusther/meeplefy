import {useEffect, useState} from 'react';
import {Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis} from 'recharts';
import {Box, Typography} from '@mui/material';
import api from '../../axiosConfig';
import DashboardCard from '../../common/DashboardCard.jsx';
import {colors} from '../../themes/theme.js';

const SERIES = [colors.dice[8], colors.dice[6], colors.dice[4], colors.dice[10], colors.dice[12], colors.dice[20], colors.accent];

// Loads every dashboard statistic once and reloads it when refreshKey changes.
export function useUserStats(refreshKey) {
    const [stats, setStats] = useState({playsPerMonth: [], mostPlayedGames: [], winRate: null, mostPlayedWith: [], loading: true});

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            api.get('/play/get_plays_per_month/'),
            api.get('/play/get_user_most_played_games/'),
            api.get('/play/get_win_rate/'),
            api.get('/play/get_most_played_with/'),
        ]).then(([monthRes, gamesRes, winRes, coPlayersRes]) => {
            if (cancelled) return;
            setStats({
                playsPerMonth: monthRes.data,
                mostPlayedGames: gamesRes.data,
                winRate: winRes.data.win_rate,
                mostPlayedWith: coPlayersRes.data,
                loading: false,
            });
        }).catch((error) => {
            console.error('Error cargando estadísticas', error);
            if (!cancelled) setStats((s) => ({...s, loading: false}));
        });
        return () => { cancelled = true; };
    }, [refreshKey]);

    return stats;
}

const Empty = () => (
    <Typography sx={{color: colors.muted, fontSize: 14}}>Todavía no hay datos.</Typography>
);

const tooltipProps = {
    cursor: {fill: 'rgba(129,162,185,.12)'},
    contentStyle: {borderRadius: 12, border: 0, boxShadow: '0 8px 24px rgba(24,35,46,.15)', fontFamily: 'Inter'},
};

export const PlaysPerMonthCard = ({data}) => (
    <DashboardCard title="Partidas por mes" sx={{height: '100%'}}>
        {data.length === 0 ? <Empty/> : (
            <Box sx={{height: 190}}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.map((d) => ({...d, label: d.month.slice(0, 3)}))} margin={{top: 8, right: 0, left: 0, bottom: 0}}>
                        <defs>
                            <linearGradient id="monthBar" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={colors.accent}/>
                                <stop offset="100%" stopColor="#9fbdd2"/>
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: colors.muted, fontSize: 12}}/>
                        <Tooltip {...tooltipProps} formatter={(v) => [v, 'Partidas']} labelFormatter={(_, p) => p?.[0]?.payload?.month}/>
                        <Bar dataKey="count" fill="url(#monthBar)" radius={[8, 8, 3, 3]} maxBarSize={56}
                             activeBar={{fill: colors.navy}}/>
                    </BarChart>
                </ResponsiveContainer>
            </Box>
        )}
    </DashboardCard>
);

export const MostPlayedGamesCard = ({data}) => {
    const max = Math.max(...data.map((d) => d.count), 1);
    return (
        <DashboardCard title="Juegos más jugados" sx={{height: '100%'}}>
            {data.length === 0 ? <Empty/> : (
                <Box sx={{display: 'grid', gap: 1.5}}>
                    {data.slice(0, 6).map((g, i) => (
                        <Box key={g.boardgame__name} sx={{display: 'grid', gridTemplateColumns: 'minmax(0, 200px) 1fr 32px', gap: 1.5, alignItems: 'center'}}>
                            <Typography noWrap sx={{fontSize: 14, fontWeight: 500}}>{g.boardgame__name}</Typography>
                            <Box sx={{height: 10, borderRadius: 99, backgroundColor: colors.surface, overflow: 'hidden'}}>
                                <Box sx={{height: '100%', width: `${(g.count / max) * 100}%`, borderRadius: 99, backgroundColor: SERIES[i % SERIES.length]}}/>
                            </Box>
                            <Typography sx={{fontSize: 14, fontWeight: 700, textAlign: 'right'}}>{g.count}</Typography>
                        </Box>
                    ))}
                </Box>
            )}
        </DashboardCard>
    );
};

export const PlayedWithCard = ({data}) => (
    <DashboardCard title="Con quién juegas más" sx={{height: '100%'}}>
        {data.length === 0 ? <Empty/> : (
            <Box sx={{display: 'flex', alignItems: 'center', gap: 2}}>
                <Box sx={{width: 150, height: 150, flexShrink: 0}}>
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={data} dataKey="times_played" nameKey="player_name" innerRadius={44} outerRadius={70}
                                 paddingAngle={2} stroke="none">
                                {data.map((_, i) => <Cell key={i} fill={SERIES[i % SERIES.length]}/>)}
                            </Pie>
                            <Tooltip {...tooltipProps} formatter={(v, n) => [`${v} partidas`, n]}/>
                        </PieChart>
                    </ResponsiveContainer>
                </Box>
                <Box sx={{display: 'grid', gap: 1, minWidth: 0, flex: 1}}>
                    {data.slice(0, 6).map((p, i) => (
                        <Box key={p.player_name} sx={{display: 'flex', alignItems: 'center', gap: 1, fontSize: 14}}>
                            <Box sx={{width: 10, height: 10, borderRadius: 99, backgroundColor: SERIES[i % SERIES.length], flexShrink: 0}}/>
                            <Typography noWrap sx={{flex: 1, fontSize: 14}}>{p.player_name}</Typography>
                            <Typography sx={{fontSize: 14, fontWeight: 700}}>{p.times_played}</Typography>
                        </Box>
                    ))}
                </Box>
            </Box>
        )}
    </DashboardCard>
);
