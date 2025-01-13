import {useState, useEffect} from 'react';
import api from '../../axiosConfig.js';
import {
    Box,
    Button,
    TextField,
    Card,
    Typography,
    CircularProgress
} from '@mui/material';

import {useAuth} from '../../common/AuthContext'; // Import the useAuth hook
import UserAvatar from './UserAvatar'; // Imports the UserAvatar component

const UserProfile = () => {
    const {user, setUser, loading, setLoading} = useAuth(); // Obtiene datos y funciones del contexto
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        email: user?.email || '',
        username: user?.username || '',
        bio: user?.bio || '',
        profileImage: user?.picture || null,
        bgg_username: user?.bgg_username || '',
    });

    const [previewImage, setPreviewImage] = useState(null); // Para la previsualización de la imagen

    useEffect(() => {
        // Obtiene los datos del usuario de la API
        const fetchUser = async () => {
            try {
                const response = await api.get('user/current_user');
                setUser(response.data);
                setFormData({
                    first_name: response.data.first_name || '',
                    last_name: response.data.last_name || '',
                    email: response.data.email || '',
                    username: response.data.username || '',
                    bio: response.data.bio || '',
                    bgg_username: response.data.bgg_username || '',
                    profileImage: response.data.picture || null, // URL de la imagen de perfil
                });

                // Establece la imagen actual como la previsualización inicial
                setPreviewImage(response.data.picture);
            } catch (err) {
                console.error('Error when loading user data:', err);
                setError('Error when loading user data');
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    const handleInputChange = (e) => {
        const {name, value} = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    // Toggle edit mode
    const handleEditToggle = () => {
        setEditing(!editing);
    };

    // Handle profile image change
    const handlePictureChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData((prevData) => ({
                ...prevData,
                profileImage: file, // Guardamos el archivo seleccionado
            }));
            setPreviewImage(URL.createObjectURL(file)); // Establecemos la URL de la previsualización
        }
    };

    // Handle deletion of profile picture
    const handleDeletePicture = async () => {
        try {
            // Make API request to delete the photo or set picture to null
            await api.patch(`/user/${user.id}/`, {picture: null});
            setUser((prevUser) => ({...prevUser, picture: null})); // Remove picture from context
            setPreviewImage(null); // Clear the preview image
        } catch (err) {
            console.error("Error deleting profile picture:", err);
        }
    };

    const handleSaveChanges = async () => {
        try {
            setLoading(true);

            // Creamos un objeto FormData para enviar los datos
            const updateData = new FormData();
            if (formData.first_name) updateData.append('first_name', formData.first_name);
            if (formData.last_name) updateData.append('last_name', formData.last_name);
            if (formData.email) updateData.append('email', formData.email);
            if (formData.username) updateData.append('username', formData.username);
            if (formData.bio) updateData.append('bio', formData.bio);
            if (formData.bgg_username) updateData.append('bgg_username', formData.bgg_username);
            if (formData.profileImage instanceof File) {
                updateData.append('picture', formData.profileImage);
            }

            const response = await api.patch(`/user/${user.id}/`, updateData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            // Actualiza `user` y `previewImage` con los nuevos datos
            setUser({
                ...user,
                ...formData,
                picture: response.data.picture, // URL de la imagen actualizada
            });
            setPreviewImage(response.data.picture); // Actualiza la previsualización con la URL de la nueva imagen
            setEditing(false);
        } catch (err) {
            setError('Error when updating user data');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <CircularProgress/>;
    if (error) return <div>{error}</div>;

    return (

        <Box sx={{maxWidth: 600, mx: 'auto', p: 2}}>
            {/*<Typography variant="h4" gutterBottom>*/}
            {/*    Perfil de Usuario*/}
            {/*</Typography>*/}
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

                <Box display="flex" flexDirection="column" alignItems="center" mb={2}>
                    <UserAvatar
                        imageUrl={previewImage}
                        userName={formData.first_name}
                        userIdentifier={formData.email}
                        size={200} // Avatar's size
                    />
                    {editing && (
                        <Box display="flex" alignItems="center" mt={2}>
                            <Button variant="contained" component="label">
                                Cambiar Foto
                                <input type="file" hidden onChange={handlePictureChange}/>
                            </Button>
                            <Button variant="outlined" component="label" sx={{ml: 1}}
                                    onClick={handleDeletePicture}>
                                Eliminar Foto
                            </Button>
                        </Box>
                    )}
                </Box>
                <TextField
                    label="Nombre"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    fullWidth
                    margin="normal"
                    disabled={!editing}
                />
                <TextField
                    label="Apellido"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    fullWidth
                    margin="normal"
                    disabled={!editing}
                />
                <TextField
                    label="Email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    fullWidth
                    margin="normal"
                    disabled={!editing}
                />
                <TextField
                    label="Usuario BoardGameGeek"
                    name="bgg_username"
                    value={formData.bgg_username}
                    onChange={handleInputChange}
                    fullWidth
                    margin="normal"
                    disabled={!editing}
                />
                <TextField
                    label="Nombre de Usuario"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    fullWidth
                    margin="normal"
                    disabled={!editing}
                />
                <TextField
                    label="Biografía"
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    fullWidth
                    multiline
                    rows={4}
                    margin="normal"
                    disabled={!editing}
                />

                <Box mt={2} display="flex" justifyContent="space-between">
                    {!editing ? (
                        <Button variant="contained" color="primary" onClick={handleEditToggle}>
                            Editar Perfil
                        </Button>
                    ) : (
                        <>
                            <Button variant="contained" color="primary" onClick={handleSaveChanges}>
                                Guardar Cambios
                            </Button>
                            <Button variant="outlined" onClick={handleEditToggle}>
                                Cancelar
                            </Button>
                        </>
                    )}
                </Box>
            </Card>
        </Box>
    );
};

export default UserProfile;
