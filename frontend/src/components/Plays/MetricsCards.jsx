import {Box, Card, Typography} from '@mui/material';
import {colors} from '../../themes/theme.js';

// Small trend line drawn from a list of numbers.
const Sparkline = ({values, color}) => {
    if (!values || values.length < 2) return <Box sx={{height: 34}}/>;
    const max = Math.max(...values, 1);
    const step = 100 / (values.length - 1);
    const points = values.map((v, i) => `${i * step},${28 - (v / max) * 24}`).join(' ');
    return (
        <svg viewBox="0 0 100 30" preserveAspectRatio="none" style={{width: '100%', height: 34, display: 'block'}}>
            <polyline fill="none" stroke={color} strokeWidth="2.5" vectorEffect="non-scaling-stroke"
                      strokeLinejoin="round" strokeLinecap="round" points={points}/>
        </svg>
    );
};

const Meter = ({value, color}) => (
    <Box sx={{height: 34, display: 'flex', alignItems: 'center'}}>
        <Box sx={{flex: 1, height: 6, borderRadius: 99, backgroundColor: colors.surfaceAlt, overflow: 'hidden'}}>
            <Box sx={{width: `${Math.min(100, value)}%`, height: '100%', backgroundColor: color, borderRadius: 99}}/>
        </Box>
    </Box>
);

const MetricCard = ({title, value, children}) => (
    <Card sx={{p: 2.5}}>
        <Typography sx={{color: colors.muted, fontSize: 13, fontWeight: 500}}>{title}</Typography>
        <Typography sx={{fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em', my: 0.75}}>{value}</Typography>
        {children}
    </Card>
);

const MetricsCards = ({metrics, playsPerMonth = []}) => {
    const monthly = playsPerMonth.map((m) => m.count);
    const winRate = Math.round(metrics.winRate ?? 0);
    return (
        <Box sx={{display: 'grid', gap: 2.25, gridTemplateColumns: {xs: '1fr 1fr', lg: 'repeat(4, 1fr)'}}}>
            <MetricCard title="Partidas jugadas" value={metrics.gamesPlayed}>
                <Sparkline values={monthly} color={colors.accent}/>
            </MetricCard>
            <MetricCard title="Partidas ganadas" value={metrics.gamesWon}>
                <Meter value={metrics.gamesPlayed ? (metrics.gamesWon / metrics.gamesPlayed) * 100 : 0} color={colors.dice[6]}/>
            </MetricCard>
            <MetricCard title="Tasa de victorias" value={`${winRate} %`}>
                <Meter value={winRate} color={colors.dice[4]}/>
            </MetricCard>
            <MetricCard title="Mejor puntuación" value={`${metrics.bestScore ?? 0} pts`}>
                <Typography sx={{height: 34, display: 'flex', alignItems: 'center', color: colors.muted, fontSize: 13}}>
                    Tu récord en una partida
                </Typography>
            </MetricCard>
        </Box>
    );
};

export default MetricsCards;
