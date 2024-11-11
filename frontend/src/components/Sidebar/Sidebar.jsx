import React, { useState } from 'react';
import { Drawer, Box, IconButton, List, ListItem, ListItemIcon, ListItemText, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import MailIcon from '@mui/icons-material/Mail';
import { styled, useTheme } from '@mui/material/styles';

const drawerWidth = 240;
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

  const handleDrawerToggle = () => {
    setOpen(!open);
  };

  return (
    <DrawerStyled variant="permanent" open={open} sx={{boxShadow: '2px 0 5px rgba(0, 0, 0, 0.2)', }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: open ? 'flex-start' : 'center', p: 2 }}>
          {/*<Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2 }}>*/}
          {/*  <Typography variant="h6" component="div">*/}
          {/*    /!* Optional Logo *!/*/}
          {/*    <img src="/path/to/logo.png" alt="Logo" style={{ width: '80%' }} />*/}
          {/*  </Typography>*/}
          {/*</Box>*/}

          {/* Botón para abrir/cerrar el sidebar */}
         <IconButton
          color="inherit"
          onClick={handleDrawerToggle}
          edge="start"
          sx={{
            alignSelf: open ? 'flex-end' : 'center',
            marginLeft: open ? 'auto' : '0',
            justifyContent: 'center',
            alignItems: 'center',
            display: 'flex',
            width: '100%', // Aseguramos que ocupe todo el ancho para centrado
            transition: 'all 0.3s ease', // Transición suave para todos los cambios de estilo
          }}
        >
          <MenuIcon />
        </IconButton>
      </Box>

      {/* Lista de opciones */}
      <List>
        {['Inbox', 'Starred', 'Send email', 'Drafts'].map((text, index) => (
          <ListItem button key={text}>
            <ListItemIcon>
              {index % 2 === 0 ? <InboxIcon /> : <MailIcon />}
            </ListItemIcon>
            <ListItemText primary={text} sx={{ opacity: open ? 1 : 0 }} />
          </ListItem>
        ))}
      </List>

    </DrawerStyled>
  );
}

export default Sidebar;
