import {Box, Card, Typography} from '@mui/material';

// White card with a small title row, used across the dashboard.
const DashboardCard = ({title, action, children, sx}) => (
    <Card sx={{p: 2.5, ...sx}}>
        {(title || action) && (
            <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.75}}>
                {title && <Typography variant="h6" component="h2">{title}</Typography>}
                {action}
            </Box>
        )}
        {children}
    </Card>
);

export default DashboardCard;
