import {
  Box,
  Button,
  TextField,
  Card,
  Typography,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { useState, useEffect } from 'react';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../common/AuthContext'; // Import the useAuth hook
import api from '../../axiosConfig.js';
import UserAvatar from './UserAvatar'; // Imports the UserAvatar component

const UserProfile = () => {
  const { user, setUser, loading, setLoading, logout } = useAuth(); // Obtiene datos y funciones del contexto
  const [editing, setEditing] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const [open, setOpen] = useState(false); // Estado para el diálogo de confirmación
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    username: user?.username || '',
    bio: user?.bio || '',
    profileImage: user?.picture || null,
    bgg_username: user?.bgg_username || '',
  });

  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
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
          profileImage: response.data.picture || null,
        });
        setPreviewImage(response.data.picture);
      } catch (err) {
        console.error('Error when loading user data:', err);
        enqueueSnackbar('Error when loading user data', { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleDeleteUser = async () => {
    try {
      await api.delete(`/user/${user.id}/`);
      logout(); // Cierra la sesión
      navigate('/'); // Redirige a la página de inicio
    } catch (err) {
      console.error('Error deleting user:', err);
      enqueueSnackbar('Error deleting user', { variant: 'error' });
    } finally {
      setOpen(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSaveChanges = async () => {
    try {
      setLoading(true);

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

      setUser({
        ...user,
        ...formData,
        picture: response.data.picture,
      });
      setPreviewImage(response.data.picture);
      setEditing(false);
    } catch (err) {
      enqueueSnackbar('Error when updating user data', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handlePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prevData) => ({
        ...prevData,
        profileImage: file,
      }));
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  if (loading) return <CircularProgress />;

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', p: 2 }}>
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
            size={200}
          />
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

        <Box mt={2} display="flex" justifyContent="space-between" gap={2}>
          {!editing ? (
            <Button variant="contained" color="primary" onClick={() => setEditing(true)}>
              Editar Perfil
            </Button>
          ) : (
            <>
              <Button variant="contained" color="primary" onClick={handleSaveChanges}>
                Guardar Cambios
              </Button>
              <Button variant="outlined" onClick={() => setEditing(false)}>
                Cancelar
              </Button>
            </>
          )}
          <Button variant="outlined" color="error" onClick={() => setOpen(true)}>
            Eliminar Cuenta
          </Button>
        </Box>

        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          aria-labelledby="delete-account-dialog-title"
          aria-describedby="delete-account-dialog-description"
        >
          <DialogTitle id="delete-account-dialog-title">
            ¿Estás seguro de que quieres eliminar tu cuenta?
          </DialogTitle>
          <DialogContent>
            <DialogContentText id="delete-account-dialog-description">
              Esta acción es irreversible. Se eliminará toda tu información.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)} color="primary">
              Cancelar
            </Button>
            <Button onClick={handleDeleteUser} color="error">
              Eliminar
            </Button>
          </DialogActions>
        </Dialog>
      </Card>
    </Box>
  );
};

export default UserProfile;
