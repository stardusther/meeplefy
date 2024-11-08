import {useState, useEffect} from 'react';
import api from '../../axiosConfig.js'; // Import axios' instance

import {
    Box,
    Button,
    TextField,
    Card,
    CardContent,
    Avatar,
    Typography,
    Divider,
    CircularProgress
} from '@mui/material';
// import UserInfo from './UserInfo';
// import UserDetails from './UserDetails';

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        username: '',
        bio: '',
        picture: null,
    });

    const [previewImage, setPreviewImage] = useState(null); // Image Preview

    useEffect(() => {
        // Get user data from the API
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
                    profileImage: response.data.picture || null, // URL de la imagen de perfil
                });

                // Set current image as preview
                setPreviewImage(response.data.picture);

            } catch (err) {
                setError('Error al cargar los datos del usuario');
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

    const handleEditToggle = () => {
        setEditing(!editing);
    };

    const handleImageChange = (e) => {
        setFormData((prevData) => ({
            ...prevData,
            profileImage: e.target.files[0], // Almacenamos el archivo seleccionado
        }));
    };

    const handleSaveChanges = async () => {
        try {
            // Start loading
            setLoading(true);

            // Create a new FormData object to send the data to the API
            const updateData = new FormData();
            if (formData.first_name) updateData.append('first_name', formData.first_name);
            if (formData.last_name) updateData.append('last_name', formData.last_name);
            if (formData.email) updateData.append('email', formData.email);
            if (formData.username) updateData.append('username', formData.username);
            if (formData.bio) updateData.append('bio', formData.bio);
            if (formData.profileImage instanceof File) {
                updateData.append('picture', formData.profileImage);
            }

            // Send the data to the API
            const response = await api.patch(`/user/${user.id}/`, updateData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            // Update user data with the new values
            setUser({
                ...user, // Keep the previous values
                ...formData, // Update with the new values
                picture: response.data.picture, // Add new picture's URL
            });

            // Set the new image as preview
            setPreviewImage(response.data.picture);
            // Stop editing (toggle)
            setEditing(false);
        } catch (err) {
            setError('Error al actualizar los datos del usuario');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <CircularProgress/>;
    if (error) return <div>{error}</div>;

    return (
        <Box sx={{maxWidth: 600, mx: 'auto', p: 2}}>
            {/*<Typography variant="h4" gutterBottom>*/}
            {/*  Perfil de Usuario*/}
            {/*</Typography>*/}
            <Box display="flex" flexDirection="column" alignItems="center" mb={2}>
                <Avatar
                    src={previewImage || 'default-avatar-url.jpg'} // Use the preview image or a default one
                    alt="Foto de perfil"
                    sx={{width: 200, height: 200, mb: 1}}
                />
                {editing && (
                    <Button variant="contained" component="label">
                        Cambiar Foto
                        <input type="file" hidden onChange={handleImageChange}/>
                    </Button>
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
        </Box>
    );
};


export default UserProfile