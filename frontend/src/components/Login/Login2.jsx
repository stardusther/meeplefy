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
    Typography
} from '@mui/material';

import {LockOutlined, MailOutlined} from '@mui/icons-material';
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Aquí puedes manejar el inicio de sesión
        console.log('Email:', email);
        console.log('Password:', password);

        try {
            const response = await fetch('http://localhost:8000/api/user/login/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({email, password}),
            });

            const data = await response.json();
            if (response.ok) {
                // Éxito: manejar la respuesta
                console.log('Login successful:', data);
                alert('Login successful');
            } else {
                // Error: manejar el error
                setErrorMessage(data.message || 'Login failed');
            }
        } catch (error) {
            console.error('Error during login:', error);
            setErrorMessage('Something went wrong.');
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
