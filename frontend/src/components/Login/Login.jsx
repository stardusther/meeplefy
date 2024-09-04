import {useState} from 'react';
import {Button, Input, Typography, Card, Box, Link, FormLabel} from '@mui/joy';
import {Divider} from '@mui/material';
import {LockOutlined, MailOutlineRounded} from "@mui/icons-material";
import './Login.css';
import {meeplefyTheme} from "../../themes/theme.js";

function Login() {
    // Estados para almacenar el email y la contraseña
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Función que maneja el envío del formulario
    const handleSubmit = (event) => {
        event.preventDefault();
        // Aquí puedes manejar el login, como enviar datos al backend
        console.log('Email:', email);
        console.log('Password:', password);
    };

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                padding: 2,

            }}
        >
            <Card
                variant="outlined"
                sx={{
                    padding: 3,
                    width: {
                        xs: '90%',   // Para pantallas pequeñas
                        sm: '400px', // Para pantallas medianas
                        md: '450px', // Para pantallas grandes
                    },
                    maxWidth: '100%',
                    boxShadow: 'sm',
                    minHeight: '400px',
                }}
            >
                <Typography level="h2" component="h1" textAlign="center" color="primary"
                            fontWeight="light" marginBottom={2}>
                    ¡Bienvenido!
                </Typography>
                <Divider role="presentation" inset="none" sx={{
                }}>o</Divider>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    <form onSubmit={handleSubmit} style={{marginTop: '10%'}}>
                        <FormLabel>Correo
                        <Input
                            startDecorator={<MailOutlineRounded color="neutral.200"/>}
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            sx={{marginBottom: 3}}
                            fullWidth
                        /></FormLabel>

                        <FormLabel>Contraseña
                        <Input
                            startDecorator={<LockOutlined/>}
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            sx={{marginBottom: 3}}
                            fullWidth
                        /></FormLabel>

                        <Button type="submit" variant="solid" color="primary" fullWidth>
                            Iniciar Sesión
                        </Button>
                        <Typography
                            textAlign="center"
                            endDecorator={<Link href="/sign-up">Regístrate</Link>}
                            sx={{fontSize: 'sm', alignSelf: 'center', marginTop: 2}}
                        >
                            ¿No tienes cuenta?
                        </Typography>
                    </form>
                </Box>
            </Card>
        </Box>
    );
}

export default Login;
