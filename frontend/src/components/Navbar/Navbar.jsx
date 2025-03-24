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
            await api.post('/user/logout/')
            localStorage.removeItem('token');
            logout();
            navigate('/');
        } catch (error) {
            if (error.response) {
                setErrorMessage(error.response.data.message || 'Logout failed');
            } else {
                setErrorMessage('Something went wrong.');
            }
        }
    };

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
                <Typography variant="h4" component={Link} to="/"
                            sx={{textDecoration: "none", color: "inherit"}}>
                    Meeplefy
                </Typography>

                {/* Menú de navegación centrado */}
                {isAuthenticated && (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: 4, // Espaciado uniforme
                        }}
                    >
                        {["Dashboard", "Explore", "Library", "Plays"].map((text, index, array) => {
                            const path = `/${text.toLowerCase()}`;
                            const isActive = location.pathname === path; // Verificar si es la página actual

                            return (
                                <Box key={text} sx={{display: "flex", alignItems: "center"}}>
                                    <Button
                                        component={Link}
                                        to={path}
                                        sx={{
                                            textTransform: "none",
                                            fontSize: "1rem",
                                            color: isActive ? "primary" : "black", // Verde si está activo
                                            fontWeight: isActive ? "bold" : "normal",
                                            textDecoration: isActive ? "underline" : "none", // Subrayado si está activo
                                            paddingX: 2, // Mejor espaciado
                                            "&:hover": {color: "gray"},
                                        }}
                                    >
                                        {text}
                                    </Button>

                                    {/* Barra vertical bien alineada */}
                                    {index < array.length - 1 && (
                                        <Box
                                            sx={{
                                                width: "1px",
                                                height: "1em", // Misma altura que el texto
                                                backgroundColor: "lightgray",
                                                marginX: 2, // Espaciado correcto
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
                                Login
                            </Button>
                            <Button color="primary" variant="contained" component={Link}
                                    to="/sign-up">
                                Sign Up
                            </Button>
                        </>
                    )}
                </Box>
            </Toolbar>
        </AppBar>
    );
}

export default Navbar;
