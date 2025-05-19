import {useState} from 'react'
import api from "../axiosConfig.js";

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
        <button onClick={handleConnect} disabled={isLoading}>
            {isLoading ? 'Conectando...' : 'Conectar con Google Calendar'}
        </button>
    )
}

export default ConnectGoogleCalendar
