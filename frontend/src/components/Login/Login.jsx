import {useState} from 'react';

import {
    Box,
    Button,
    Card,
    Container,
    Divider,
    InputAdornment,
    Link,
    TextField,
    Typography,
    Alert
} from '@mui/material';

import {LockOutlined, MailOutlined} from '@mui/icons-material';
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded';
import { useNavigate } from 'react-router-dom';
import axios from "axios";
import { useAuth } from '../../common/AuthContext';
import api from "../../axiosConfig.js";

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            const response = await api.post('user/login/', {
                email,
                password,
            });
            const token = response.data.token;
            login(token); // Llamar a la función de login del contexto (AuthContext.jsx)

            navigate('/dashboard');
        } catch (error) {
            if (error.response) {
                setErrorMessage(error.response.data.message || 'Login failed');
            } else {
                setErrorMessage('Something went wrong.');
            }
        }
    };

    return (
        <Container maxWidth="sm"
                   sx={{
                       minHeight: '100vh',
                       display: 'flex',
                       flexDirection: 'column',
                       justifyContent: 'center',
                       alignItems: 'center',
                   }}
        >
            {/* Contenedor principal */}
            <Card
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    p: 3.5,
                    borderRadius: 2,
                    boxShadow: 3,
                    minHeight: '60vh',
                }}
            >
                {/* Texto de bienvenida */}
                <SportsEsportsRoundedIcon color='primary' fontSize='large'/>
                <Typography component="h1" variant="h4" gutterBottom color='primary'>
                    ¡Hola de nuevo!
                </Typography>
                {/* Mostrar el error general si existe */}
                {errorMessage && (
                    <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
                        {errorMessage}
                    </Alert>
                )}
                <Divider role="presentation" variant='middle' flexItem sx={{
                    margin: 2,
                }}/>
                {/* Formulario */}

                <Box component="form" onSubmit={handleSubmit} sx={{mt: 2, width: '100%'}}>
                    {/* Campo de correo electrónico */}
                    <TextField
                        label="Correo Electrónico"
                        type="email"
                        fullWidth
                        required
                        margin="normal"
                        value={email}
                        size='small'
                        onChange={(e) => setEmail(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <MailOutlined fontSize='small'/>
                                </InputAdornment>
                            ),
                        }}
                    />

                    {/* Campo de contraseña */}
                    <TextField
                        label="Contraseña"
                        type="password"
                        fullWidth
                        required
                        margin="normal"
                        value={password}
                        size='small'
                        onChange={(e) => setPassword(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <LockOutlined fontSize='small'/>
                                </InputAdornment>
                            ),
                        }}
                    />

                    {/* Botón para enviar */}
                    <Button type="submit" fullWidth variant="contained" color="primary"
                            sx={{mt: 3, mb: 2}}>
                        Iniciar Sesión
                    </Button>

                    {/* Link para registro */}
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}>
                        <Typography align="center" variant='p' width='inherit'>
                            ¿No tienes una cuenta?{' '}
                            <Link href="/sign-up" variant="body2">
                                Regístrate
                            </Link>
                        </Typography>
                    </Box>
                </Box>
            </Card>
        </Container>
    );
}

export default Login;
