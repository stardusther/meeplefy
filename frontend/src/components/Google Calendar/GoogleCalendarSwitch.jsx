import {useEffect, useState} from 'react';
import {CircularProgress, FormControlLabel, Switch, Typography} from '@mui/material';
import api from '../../axiosConfig';

const GoogleCalendarSwitch = ({value, onChange}) => {
    const [connected, setConnected] = useState(null);

    useEffect(() => {
        const checkConnection = async () => {
            try {
                const res = await api.get('/google/oauth/is_connected/');
                setConnected(res.data.connected);
            } catch {
                setConnected(false);
            }
        };

        checkConnection();
    }, []);

    if (connected === null) return <CircularProgress size={20}/>;
    if (!connected) {
        return (
            <Typography variant="body2" sx={{color: 'text.secondary', mt: 1}}>
                Conecta tu cuenta de Google en tu perfil para activar la creación de eventos en
                Google Calendar.
            </Typography>
        );
    }

    return (
        <FormControlLabel
            control={
                <Switch
                    checked={value}
                    onChange={(e) => onChange(e.target.checked)}
                    color="primary"
                />
            }
            label="Crear evento en Google Calendar"
        />
    );
};

export default GoogleCalendarSwitch;
