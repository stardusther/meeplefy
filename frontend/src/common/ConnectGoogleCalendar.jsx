import {useState} from 'react'
import api from "../axiosConfig.js";
import {Button, CircularProgress, Box} from '@mui/material';
import {FcGoogle} from 'react-icons/fc'; // ícono Google a color

const ConnectGoogleCalendar = () => {
    const [isLoading, setIsLoading] = useState(false)

    const handleConnect = async () => {
        setIsLoading(true)
        try {
            const response = await api.get('/google/oauth/url/')
            const authUrl = response.data.auth_url
            // Redirigir al usuario a Google
            window.location.href = authUrl
        } catch (error) {
            console.error('Error al obtener el URL de autenticación:', error)
            alert('No se pudo iniciar la conexión con Google Calendar.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Button
            onClick={handleConnect}
            disabled={isLoading}
            variant="outlined"
            sx={{
                backgroundColor: 'white',
                borderColor: '#dadce0',
                color: '#3c4043',
                fontWeight: 500,
                textTransform: 'none',
                px: 3,
                py: 1.5,
                borderRadius: 2,
                '&:hover': {
                    backgroundColor: '#f7f8f8',
                    borderColor: '#dadce0',
                },
            }}
            startIcon={
                isLoading ? null : (
                    <Box sx={{display: 'flex', alignItems: 'center'}}>
                        <FcGoogle size={22}/>
                    </Box>
                )
            }
        >
            {isLoading ? <CircularProgress size={22}/> : 'Conectar con Google Calendar'}
        </Button>

    )
}

export default ConnectGoogleCalendar
