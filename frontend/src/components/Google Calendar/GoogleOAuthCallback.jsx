import {useRef, useEffect, useState} from 'react'
import {useNavigate} from 'react-router-dom'
import api from "../../axiosConfig.js";
import {useSnackbar} from 'notistack';
import {useAuth} from "../../common/AuthContext.jsx";

const GoogleOAuthCallback = () => {
    const [status, setStatus] = useState('Procesando autorización...')
    const navigate = useNavigate()
    const {enqueueSnackbar} = useSnackbar()
    const {token} = useAuth()

    const hasFetched = useRef(false)


    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search)
        const code = urlParams.get('code')

        if (!code || !token || hasFetched.current) return

        hasFetched.current = true

        api.get(`/google/oauth/callback/?code=${code}`)
            .then(() => {
                enqueueSnackbar('Google Calendar conectado con éxito.', {variant: 'success'})
                setTimeout(() => navigate('/'), 2000)
            })
            .catch((err) => {
                enqueueSnackbar('Error al conectar con Google.', {variant: 'error'})
            })
    }, [token])

    return <p>{status}</p>
}

export default GoogleOAuthCallback
