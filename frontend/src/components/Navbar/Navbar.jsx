import {AppBar, Box, Button, Toolbar, Typography} from '@mui/material';
import {useState} from "react";
import {Link, useNavigate} from 'react-router-dom';

import api from "../../axiosConfig.js";
import AccountMenu from "./AccountMenu";
import {useAuth} from '../../common/AuthContext';

function Navbar() {
    const {isAuthenticated, logout} = useAuth();
    const [errorMessage, setErrorMessage] = useState('');
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await api.post('/user/logout/');
            localStorage.removeItem('token');
            logout();
            navigate('/');
        } catch (error) {
            if (error.response) {
                setErrorMessage(error.response.data.message || 'Error al cerrar sesión');
            } else {
                setErrorMessage('Algo salió mal.');
            }
        }
    };

    const menuItems = [
        {label: "Tablero", path: "/dashboard"},
        {label: "Explorar", path: "/explore"},
        {label: "Biblioteca", path: "/library"},
    ];

    return (
        <AppBar
            position="sticky"
            sx={{
                backgroundColor: "white",
                color: "black",
                boxShadow: "none",
                paddingX: 3,
            }}
        >
            <Toolbar
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                {/* Título */}
                <Box component={Link} to="/" sx={{display: "flex", alignItems: "center", gap: 1.25, textDecoration: "none", color: "inherit"}}>
                    <Box component="img" src="/favicon.svg" alt="" sx={{width: 34, height: 34}}/>
                    <Typography sx={{fontWeight: 800, fontSize: 22, letterSpacing: "-0.02em"}}>Meeplefy</Typography>
                </Box>

                {/* Menú de navegación centrado */}
                {isAuthenticated && (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: 4,
                        }}
                    >
                        {menuItems.map((item, index) => {
                            const isActive = location.pathname === item.path;

                            return (
                                <Box key={item.label} sx={{display: "flex", alignItems: "center"}}>
                                    <Button
                                        component={Link}
                                        to={item.path}
                                        sx={{
                                            textTransform: "none",
                                            fontSize: "1rem",
                                            color: isActive ? "primary" : "black",
                                            fontWeight: isActive ? "bold" : "normal",
                                            textDecoration: isActive ? "underline" : "none",
                                            paddingX: 2,
                                            "&:hover": {color: "gray"},
                                        }}
                                    >
                                        {item.label}
                                    </Button>

                                    {index < menuItems.length - 1 && (
                                        <Box
                                            sx={{
                                                width: "1px",
                                                height: "1em",
                                                backgroundColor: "lightgray",
                                                marginX: 2,
                                                alignSelf: "center",
                                            }}
                                        />
                                    )}
                                </Box>
                            );
                        })}
                    </Box>
                )}

                {/* Botones de autenticación */}
                <Box sx={{display: "flex", alignItems: "center", gap: 2}}>
                    {isAuthenticated ? (
                        <AccountMenu handleLogout={handleLogout}/>
                    ) : (
                        <>
                            <Button color="inherit" component={Link} to="/login">
                                Iniciar sesión
                            </Button>
                            <Button color="primary" variant="contained" component={Link}
                                    to="/sign-up">
                                Registrarse
                            </Button>
                        </>
                    )}
                </Box>
            </Toolbar>
        </AppBar>
    );
}

export default Navbar;
