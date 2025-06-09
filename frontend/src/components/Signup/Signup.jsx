import {useState} from 'react';
import {
    Box,
    Button,
    Card,
    Container,
    Divider,
    FormHelperText,
    InputAdornment,
    Link,
    TextField,
    Typography
} from '@mui/material';

import {LockOutlined, MailOutlined} from '@mui/icons-material';
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded';
import {useNavigate} from 'react-router-dom';
import api from "../../axiosConfig.js";
import {useSnackbar} from 'notistack';

function Signup() {
    const [email, setEmail] = useState('');
    const [confirmEmail, setConfirmEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState([]);
    const {enqueueSnackbar} = useSnackbar();
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (email !== confirmEmail) {
            setEmailError('Los correos electrónicos no coinciden');
            return;
        } else {
            setEmailError('');
        }

        try {
            await api.post('/user/', {
                email: email,
                password: password,
            });

            setPasswordError(''); // limpiar error de password
            navigate('/login');
        } catch (error) {
            if (error.response) {
                const data = error.response.data;

                if (data.password) {
                    setPasswordError(Array.isArray(data.password) ? data.password : [data.password]);
                } else {
                    setPasswordError([]);
                }


                if (data.email) {
                    setEmailError(Array.isArray(data.email) ? data.email.join(' ') : data.email);
                }

                if (data.message) {
                    enqueueSnackbar(data.message, {variant: 'error'});
                }
            } else {
                enqueueSnackbar('Algo salió mal', {variant: 'error'});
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
                <Typography component="h1" variant="h4" gutterBottom color='primary'>
                    ¡Bienvenido!
                </Typography>
                <SportsEsportsRoundedIcon color='primary' fontSize='large'/>

                <Divider role="presentation" variant='middle' flexItem sx={{margin: 2}}/>

                <Box component="form" onSubmit={handleSubmit} sx={{mt: 2, width: '100%'}}>
                    <TextField
                        label="Correo Electrónico"
                        type="email"
                        fullWidth
                        required
                        margin="normal"
                        value={email}
                        size='small'
                        onChange={(e) => setEmail(e.target.value)}
                        error={Boolean(emailError)}
                        helperText={emailError}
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
                        error={Boolean(emailError)}
                        helperText={emailError}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <MailOutlined fontSize='small'/>
                                </InputAdornment>
                            ),
                        }}
                    />

                    <TextField
                        label="Contraseña"
                        type="password"
                        fullWidth
                        required
                        margin="normal"
                        value={password}
                        size='small'
                        onChange={(e) => setPassword(e.target.value)}
                        error={Boolean(passwordError.length)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <LockOutlined fontSize='small'/>
                                </InputAdornment>
                            ),
                        }}
                    />
                    {passwordError.length > 0 && (
                        <FormHelperText error>
                            <ul style={{margin: 0, paddingLeft: '1.25rem'}}>
                                {passwordError.map((err, index) => (
                                    <li key={index}>{err}</li>
                                ))}
                            </ul>
                        </FormHelperText>
                    )}

                    <Button type="submit" fullWidth variant="contained" color="primary"
                            sx={{mt: 3, mb: 2}}>
                        Registrarse
                    </Button>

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
