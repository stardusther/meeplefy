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
} from '@mui/material';

import {LockOutlined, MailOutlined} from '@mui/icons-material';
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../common/AuthContext';
import api from "../../axiosConfig.js";
import { useSnackbar } from 'notistack';


function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { enqueueSnackbar } = useSnackbar();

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
            await login(token);
            login(token); // Llamar a la función de login del contexto (AuthContext.jsx)

            navigate('/dashboard');
        } catch (error) {
            console.log(error)
            if (error.response) {
                enqueueSnackbar(error.response.data.error || 'Login failed', { variant: 'error' })
            } else {
                enqueueSnackbar('Something went wrong.', { variant: 'error' })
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
                    p: 5,
                    borderRadius: 2,
                    boxShadow: 3,
                    minHeight: '50vh',
                }}
            >
                {/* Texto de bienvenida */}
                <Typography component="h1" variant="h4" gutterBottom color='primary'>
                    ¡Hola de nuevo!
                </Typography>
                <SportsEsportsRoundedIcon color='primary' fontSize='large'/>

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
                            sx={{mt: 5, mb: 2}}>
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
