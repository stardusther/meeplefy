import {Card, Grid, Typography} from "@mui/material";

const MetricCard = ({title, value, suffix}) => (
    <Card sx={{
        textAlign: "center",
        p: 2,
        minHeight: 135,
        flexGrow: 1,
        display: "flex",
        alignItems: "top",
        justifyContent: "top",
        flexDirection: 'column'
    }}>
        <Typography variant="h6">{title}</Typography>
        <Typography variant="h1">{value}</Typography>
        {suffix && <span>{suffix}</span>}
    </Card>
);

const MetricsCards = ({metrics}) => (
    <Grid container spacing={2} justifyContent="center">
        <Grid item xs={12} sm={4}>
            <MetricCard title="Partidas jugadas" value={metrics.gamesPlayed}/>
        </Grid>
        <Grid item xs={12} sm={4}>
            <MetricCard title="Partidas ganadas" value={metrics.gamesWon}/>
        </Grid>
        <Grid item xs={12} sm={4}>
            <MetricCard title="Mejor puntuación" value={metrics.bestScore} suffix="pts"/>
        </Grid>
    </Grid>
);

export default MetricsCards;
