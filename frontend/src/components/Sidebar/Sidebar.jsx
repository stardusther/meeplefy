import { useState } from 'react';
import { Drawer, Box, IconButton, List, ListItem, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { styled, useTheme } from '@mui/material/styles';
import { Link } from 'react-router-dom';
import { useAuth } from '../../common/AuthContext';
// Icons
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import CasinoIcon from '@mui/icons-material/Casino';
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';

const drawerWidth = 210;
const miniDrawerWidth = 60;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme) => ({
  width: miniDrawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
});

const DrawerStyled = styled(Drawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    width: open ? drawerWidth : miniDrawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    ...(open && {
      ...openedMixin(theme),
      '& .MuiDrawer-paper': openedMixin(theme),
    }),
    ...(!open && {
      ...closedMixin(theme),
      '& .MuiDrawer-paper': closedMixin(theme),
    }),
  })
);

function Sidebar() {
  const theme = useTheme();
  const [open, setOpen] = useState(true);
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
      return null;
  }

  const handleDrawerToggle = () => {
    setOpen(!open);
  };

  return (
    <DrawerStyled variant="permanent" open={open} sx={{boxShadow: '2px 0 5px rgba(0, 0, 0, 0.2)', }}>
      {/*<Box sx={{ display: 'flex', flexDirection: 'column', alignItems: open ? 'flex-start' : 'center', p: 2 }}>*/}
      {/*      <Typography variant="h6" component="div">*/}
      {/*        /!* Optional Logo *!/*/}
      {/*        <img src="/path/to/logo.png" alt="Logo" style={{ width: '80%' }} />*/}
      {/*      </Typography>*/}
      {/*</Box>*/}

      {/* Lista de opciones */}
      <List>
      {[
        { text: 'Dashboard', icon: <SpaceDashboardIcon />, link: '/dashboard' },
        { text: 'Explore', icon: <SpaceDashboardIcon />, link: '/explore' },
        { text: 'Library', icon: <CasinoIcon />, link: '/library' },
        { text: 'Profile', icon: <ListItemIcon />, link: '/profile' },
      ].map((item) => (
        <ListItem
          key={item.text}
          component={Link}
          to={item.link}
          sx={{
            textDecoration: 'none', // Sin subrayado
            color: 'inherit', // Hereda el color de su contenedor
            '&:visited': {
              color: 'inherit', // Mantiene el color original
            },
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.08)', // Efecto hover si deseas uno
            },
          }}
        >
          <ListItemIcon>{item.icon}</ListItemIcon>
          <ListItemText primary={item.text} sx={{ opacity: open ? 1 : 0 }} />
        </ListItem>
      ))}
    </List>

      {/* Colapse button */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          pb: 1,
        }}
      >
        <IconButton onClick={handleDrawerToggle}>
          {open ? <ArrowBackIosNewIcon sx={{fontSize: 20 }}/> : <ArrowForwardIosIcon sx={{fontSize: 20 }}/>} {/* Changes icon depending on state */}
        </IconButton>
      </Box>

    </DrawerStyled>
  );
}

export default Sidebar;
