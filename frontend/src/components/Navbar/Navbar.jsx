import {AppBar, Toolbar, Typography, Button, Box} from '@mui/material';
import {useEffect, useState} from "react";
import {useNavigate} from 'react-router-dom';

import api from "../../axiosConfig.js";
import AccountMenu from "./AccountMenu";
import { useAuth } from '../../common/AuthContext';
import Sidebar from "../Sidebar/Sidebar.jsx";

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
                backgroundColor: 'white',
                color: 'black',
                boxShadow: 'none',
                padding: {xs: 2, sm: 1},  // Ajuste de padding en los lados
            }}
        >
            <Toolbar variant="regular" sx={{flexDirection: {xs: 'column', sm: 'row'}}}>
                {/* Título a la izquierda */}
                <Typography
                    variant="h4"
                    component="div"
                    sx={{
                        flexGrow: 1,
                        fontSize: {xs: '1.5rem', sm: '2rem'},  // Tamaño de texto adaptable
                        textAlign: {xs: 'center', sm: 'left'},  // Centrar en móviles
                        mb: {xs: 1, sm: 0},  // Margen inferior en pantallas pequeñas
                    }}
                >
                    Meeplefy
                </Typography>

                {/* Botones a la derecha */}
                <Box sx={{display: 'flex', alignItems: 'center', gap: 2}}>
                    {isAuthenticated ? (
                        <AccountMenu handleLogout={handleLogout}/>
                    ) : (
                        <>
                            <Button
                                color="inherit"
                                href="/login"
                                size="medium"
                                sx={{
                                    marginRight: 2,
                                    fontSize: {xs: '0.8rem', sm: '1rem'},  // Ajuste de tamaño de fuente en botones
                                }}
                            >
                                Login
                            </Button>
                            <Button
                                color="primary"
                                variant="contained"
                                size="medium"
                                href="/sign-up"
                                sx={{
                                    fontSize: {xs: '0.8rem', sm: '1rem'},  // Ajuste de tamaño de fuente en botones
                                }}
                            >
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
