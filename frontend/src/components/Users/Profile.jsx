import {useState, useEffect} from 'react';
import api from '../../axiosConfig.js'; // Import axios' instance

import { Box, Button, TextField, Card, CardContent, Avatar, Typography, Divider, CircularProgress} from '@mui/material';
// import UserInfo from './UserInfo';
// import UserDetails from './UserDetails';

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
  });

  useEffect(() => {
    // Carga inicial de los datos del usuario
    const fetchUser = async () => {
      try {
        const response = await api.get('user/current_user');
        setUser(response.data);
        setFormData({
          name: response.data.name || '',
          email: response.data.email || '',
          username: response.data.username || '',
          bio: response.data.bio || '',
          profileImage: response.data.profileImage || null, // URL de la imagen de perfil

        });
      } catch (err) {
        setError('Error al cargar los datos del usuario');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleEditToggle = () => {
    setEditing(!editing);
  };

  const handleSaveChanges = async () => {
    try {
      setLoading(true);
      await api.patch('/api/user/', formData); // Cambia a la ruta correcta para actualizar el usuario
      setUser(formData); // Actualiza el estado `user` con los nuevos datos
      setEditing(false); // Sal del modo edición
    } catch (err) {
      setError('Error al actualizar los datos del usuario');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <CircularProgress />;
  if (error) return <div>{error}</div>;

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', p: 2 }}>
      <Typography variant="h4" gutterBottom>
        Perfil de Usuario
      </Typography>
      <TextField
        label="Nombre"
        name="name"
        value={formData.name}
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