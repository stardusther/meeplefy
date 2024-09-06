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
import api from "../../axiosConfig.js";

function Signup() {
    const [email, setEmail] = useState('');
    const [confirmEmail, setConfirmEmail] = useState('');

    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [emailError, setEmailError] = useState('');

    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (email !== confirmEmail) {
            setEmailError('Los correos electrónicos no coinciden'); // Mostrar mensaje de error
            return;
        } else {
            setEmailError(''); // Limpiar el mensaje de error si coinciden
        }

        try {
            await api.post('/user/', {
                email: email,
                password: password,
            });
            navigate('/login');
        } catch (error) {
            if (error.response) {
                setErrorMessage(error.response.data.message || 'Fallo al iniciar sesión');
            } else {
                setErrorMessage('Algo salió mal.');
            }
        }
    };

    return (
        <Container maxWidth="xs"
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
                    ¡Bienvenido!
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
                    <TextField
                        label="Confirme el Correo Electrónico"
                        type="email"
                        fullWidth
                        required
                        margin="normal"
                        value={confirmEmail}
                        size='small'
                        onChange={(e) => setConfirmEmail(e.target.value)}
                        error={Boolean(emailError)} // Mostrar estado de error
                        helperText={emailError} // Mostrar el mensaje de error debajo del campo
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
                        Registrarse
                    </Button>

                    {/* Link para registro */}
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}>
                        <Typography align="center" variant='p' width='inherit'>
                            ¿Ya tienes una cuenta?{' '}
                            <Link href="/login" variant="body2">
                                Inicia Sesión
                            </Link>
                        </Typography>
                    </Box>
                </Box>
            </Card>
        </Container>
    );
}

export default Signup;
