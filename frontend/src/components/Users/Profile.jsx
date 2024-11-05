import {useState, useEffect} from 'react';
import api from '../../axiosConfig.js'; // Import axios' instance

import { Box, Card, CardContent, Avatar, Typography, Divider, CircularProgress} from '@mui/material';
// import UserInfo from './UserInfo';
// import UserDetails from './UserDetails';

const UserProfile = () => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // const user = {
    //     name: 'Eduardo',
    //     email: 'hola@eduardo.com'
    // }
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await api.get('/user/current_user', { withCredentials: true }); // Get the current user
                console.log(response.data);
                setUser(response.data);
            } catch (err) {
                setError('Error al obtener los datos del usuario');
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    if (loading) return <CircularProgress/>;
    if (error) return <div>{error}</div>;

    return (
        <Card sx={{maxWidth: 400, mx: 'auto', p: 2, boxShadow: 3}}>
            <Box display="flex" alignItems="center" flexDirection="column" mb={2}>
                {/*<Avatar*/}
                {/*  src={user.avatarUrl}*/}
                {/*  alt={user.name}*/}
                {/*  sx={{ width: 100, height: 100, mb: 1 }}*/}
                {/*/>*/}
                <Typography variant="h5" fontWeight="bold">
                    {user.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {user.email || 'Usuario'}
                </Typography>
            </Box>
            <Divider/>
            {/*<CardContent>*/}
            {/*  <UserInfo email={user.email} phone={user.phone} />*/}
            {/*  <UserDetails bio={user.bio} interests={user.interests} />*/}
            {/*</CardContent>*/}
        </Card>
    );
};


export default UserProfile