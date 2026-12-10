import {Box, Typography} from '@mui/material';
import {colors} from '../themes/theme.js';

// Title, optional subtitle and actions at the top of every page.
const PageHeader = ({title, subtitle, children}) => (
    <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 3}}>
        <Box>
            <Typography variant="h4" component="h1">{title}</Typography>
            {subtitle && <Typography sx={{color: colors.subtle, mt: 0.5}}>{subtitle}</Typography>}
        </Box>
        {children && <Box sx={{display: 'flex', gap: 1.25, alignItems: 'center'}}>{children}</Box>}
    </Box>
);

export default PageHeader;
