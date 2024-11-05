import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Menu, MenuItem, IconButton, Typography } from '@mui/material';
import { brown } from '@mui/material/colors';
import { Logout } from "@mui/icons-material";

const AccountMenu = ({ handleLogout }) => {
  const [anchorEl, setAnchorEl] = useState(null);  // Estado para controlar la apertura del menú
  const open = Boolean(anchorEl);  // Verifica si el menú está abierto
  const navigate = useNavigate(); // Permite navegar a otras rutas


  // Función para abrir el menú
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

   const handleProfileNavigation = () => {
    navigate('/profile'); // Navega a la ruta /profile
    handleClose(); // Cierra el menú
  };

  // Función para cerrar el menú
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <div>
      {/* Avatar con IconButton para abrir el menú */}
      <IconButton onClick={handleClick} size="small" sx={{ ml: { xs: 1, sm: 2 } }}> {/* Ajuste de margen según el tamaño de pantalla */}
        <Avatar sx={{
          bgcolor: brown[500],
          width: { xs: 32, sm: 40 },  // Tamaño más pequeño en pantallas pequeñas
          height: { xs: 32, sm: 40 },
        }}>
          E
        </Avatar>
      </IconButton>

      {/* Menú que se abre al hacer click en el Avatar */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        disableScrollLock={true}  // Desactiva el bloqueo de desplazamiento
      >
        <MenuItem onClick={handleProfileNavigation}>
          <Typography
            textAlign="center"
            sx={{
              fontSize: { xs: '0.875rem', sm: '1rem' },  // Texto más pequeño en pantallas pequeñas
            }}
          >
            Perfil
          </Typography>
        </MenuItem>
        {/*<MenuItem onClick={handleClose}>*/}
        {/*  <Typography*/}
        {/*    textAlign="center"*/}
        {/*    sx={{*/}
        {/*      fontSize: { xs: '0.875rem', sm: '1rem' },*/}
        {/*    }}*/}
        {/*  >*/}
        {/*    Configuración*/}
        {/*  </Typography>*/}
        {/*</MenuItem>*/}
        <MenuItem onClick={handleLogout} sx={{
          display: 'flex',
            justifyContent: 'center',
              alignItems: 'center',
        }}>
          <Logout sx={{
              fontSize: { xs: '0.875rem', sm: '1rem' },
          }} />
          <Typography
            textAlign="center"
            sx={{
              fontSize: { xs: '0.875rem', sm: '1rem' },
               ml: 0.5
            }}
          >
            Cerrar sesión
          </Typography>

        </MenuItem>
      </Menu>
    </div>
  );
};

export default AccountMenu;
