import React, { useState } from 'react';
import { Drawer, Box, IconButton, List, ListItem, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { styled, useTheme } from '@mui/material/styles';

// Icons
import MenuIcon from '@mui/icons-material/Menu';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import MailIcon from '@mui/icons-material/Mail';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';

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
        {['Inbox', 'Starred', 'Send email', 'Drafts'].map((text, index) => (
          <ListItem button key={text}>
            <ListItemIcon>
              {index % 2 === 0 ? <InboxIcon /> : <MailIcon />}
            </ListItemIcon>
            <ListItemText primary={text} sx={{ opacity: open ? 1 : 0 }} />
          </ListItem>
        ))}
      </List>

      {/* Botón de colapso en la parte inferior */}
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
