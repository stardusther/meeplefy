import { useEffect, useState } from 'react';
import { Box, Typography, IconButton, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { useAuth } from '../../common/AuthContext';
import api from '../../axiosConfig';
import { useSnackbar } from 'notistack';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AddIcon from '@mui/icons-material/Add';
import CollectionsBookmarkTwoToneIcon from '@mui/icons-material/CollectionsBookmarkTwoTone';
import { useNavigate } from 'react-router-dom';

const LibraryList = () => {
  const { user } = useAuth();
  const [libraries, setLibraries] = useState([]); // Lista de librerías del usuario
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false); // Controla el diálogo
  const [selectedLibrary, setSelectedLibrary] = useState(null); // Librería seleccionada
  const [newLibraryName, setNewLibraryName] = useState('');
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLibraries = async () => {
      try {
        const response = await api.get('/library/', {
          params: { user: user.id },
        });
        setLibraries(response.data.results);
      } catch (err) {
        console.error('Error fetching libraries:', err);
        enqueueSnackbar('Error al cargar las librerías', { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchLibraries();
  }, [user.id, enqueueSnackbar]);

  const handleOpenDialog = (library) => {
    setSelectedLibrary(library);
    setNewLibraryName(library ? library.title : '');
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setSelectedLibrary(null);
    setNewLibraryName('');
  };

  const handleSaveLibrary = async () => {
    try {
      if (selectedLibrary) {
        // Editar librería existente
        await api.patch(`/library/${selectedLibrary.id}/`, {
          title: newLibraryName,
        });
        enqueueSnackbar('Librería actualizada con éxito', { variant: 'success' });
      } else {
        // Crear nueva librería
        await api.post('/library/', {
          title: newLibraryName,
          user: user.id,
        });
        enqueueSnackbar('Librería creada con éxito', { variant: 'success' });
      }

      // Refrescar lista de librerías
      const response = await api.get('/library/', {
        params: { user: user.id },
      });
      setLibraries(response.data.results);
      handleCloseDialog();
    } catch (err) {
      console.error('Error saving library:', err);
      enqueueSnackbar('Error al guardar la librería', { variant: 'error' });
    }
  };

  if (loading) return <Typography>Loading libraries...</Typography>;

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", p: 2 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center">
          <CollectionsBookmarkTwoToneIcon fontSize="large" sx={{ mr: 1, color: "primary.main" }} />
          <Typography variant="h4">Mis Librerías</Typography>
        </Box>

        <Button variant="contained" color="primary" onClick={() => handleOpenDialog(null)}>
          <AddIcon /> Añadir Librería
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <strong>Nombre</strong>
              </TableCell>
              <TableCell>
                <strong>Número de Juegos</strong>
              </TableCell>
              <TableCell align="right">
                <strong>Acciones</strong>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {libraries.map((library) => (
              <TableRow key={library.id}>
                <TableCell>{library.title}</TableCell>
                <TableCell>{library.boardgames_data.length}</TableCell>
                <TableCell align="right">
                  <IconButton color="primary" onClick={() => navigate(`/library/${library.id}`)}>
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton color="secondary" onClick={() => handleOpenDialog(library)}>
                    <EditIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleCloseDialog}>
        <DialogTitle>{selectedLibrary ? "Editar Librería" : "Añadir Nueva Librería"}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            variant="outlined"
            label="Nombre de la Librería"
            value={newLibraryName}
            onChange={(e) => setNewLibraryName(e.target.value)}
            margin="dense"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button onClick={handleSaveLibrary} variant="contained" color="primary">
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LibraryList;
