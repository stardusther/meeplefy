import {useState, useEffect} from 'react';
import api from "../axiosConfig.js";
import {Button, CircularProgress, Box} from '@mui/material';
import {FcGoogle} from 'react-icons/fc';
import {useSnackbar} from 'notistack';

const ConnectGoogleCalendar = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const {enqueueSnackbar} = useSnackbar();
  const [loadingStatus, setLoadingStatus] = useState(true);


  useEffect(() => {
    const checkConnectionStatus = async () => {
      try {
        const res = await api.get('/google/oauth/is_connected/');
        setConnected(res.data.connected);
        console.log('Conexión con Google Calendar:', res.data.connected);
      } catch (err) {
        console.error('Error comprobando conexión con Google:', err);
      } finally {
        setLoadingStatus(false); // 👈 ya se sabe si está conectado o no
      }
    };

    checkConnectionStatus();
  }, []);


  const handleConnect = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/google/oauth/url/');
      const authUrl = response.data.auth_url;
      window.location.href = authUrl;
    } catch (error) {
      console.error('Error al obtener el URL de autenticación:', error);
      enqueueSnackbar('No se pudo iniciar la conexión con Google Calendar.', {variant: 'error'});
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setIsLoading(true);
    try {
      await api.delete('/google/oauth/disconnect_calendar/');
      enqueueSnackbar('Google Calendar desconectado.', {variant: 'success'});
      setConnected(false);
    } catch (err) {
      enqueueSnackbar('Error al desconectar Google.', {variant: 'error'});
    } finally {
      setIsLoading(false);
    }
  };

  return (
      <Box sx={{mt: 2}}>
        {connected ? (
            <Button
                onClick={handleDisconnect}
                variant="outlined"
                color="error"
                disabled={isLoading}
                sx={{textTransform: 'none', borderRadius: 2, px: 3, py: 1.5}}
                startIcon={
                  isLoading ? null : (
                      <Box sx={{display: 'flex', alignItems: 'center'}}>
                        <FcGoogle size={22}/>
                      </Box>
                  )
                }
            >
              {isLoading ? <CircularProgress size={22}/> : 'Desconectar Google Calendar'}
            </Button>
        ) : (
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
        )}
      </Box>
  );
};

export default ConnectGoogleCalendar;
