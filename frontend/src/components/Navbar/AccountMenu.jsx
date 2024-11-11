import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, MenuItem, IconButton, Typography, CircularProgress } from '@mui/material';
import { Logout } from "@mui/icons-material";
import UserAvatar from "../Users/UserAvatar.jsx";
import { useAuth } from "../../common/AuthContext.jsx";

const AccountMenu = ({handleLogout}) => {
    const {user, loading } = useAuth(); // Obtiene datos y funciones del contexto

    const [anchorEl, setAnchorEl] = useState(null);  // State to manage if the menu is open
    const open = Boolean(anchorEl);  // Checks if the menu is open
    const navigate = useNavigate(); // Navigates to a new route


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

    if (loading) return <CircularProgress />; // Show a spinner if still loading
    if (!user) return null; // Don't render if user is not defined

    return (
        <div>
            {/* Avatar con IconButton para abrir el menú */}
            <IconButton onClick={handleClick} size="small" sx={{
                ml: {
                    xs: 1,
                    sm: 2
                }
            }}> {/* Ajuste de margen según el tamaño de pantalla */}
                <UserAvatar
                    imageUrl={user.picture}
                    userName={user.first_name}
                    userIdentifier={user.email}
                    size={40} // Smaller avatar size
                />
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
                            fontSize: {xs: '0.875rem', sm: '1rem'},  // Texto más pequeño en pantallas pequeñas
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
                        fontSize: {xs: '0.875rem', sm: '1rem'},
                    }}/>
                    <Typography
                        textAlign="center"
                        sx={{
                            fontSize: {xs: '0.875rem', sm: '1rem'},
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
