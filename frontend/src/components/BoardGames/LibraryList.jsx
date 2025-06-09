import {useEffect, useState} from 'react';
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography
} from '@mui/material';
import {useAuth} from '../../common/AuthContext';
import api from '../../axiosConfig';
import {useSnackbar} from 'notistack';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AddIcon from '@mui/icons-material/Add';
import CollectionsBookmarkTwoToneIcon from '@mui/icons-material/CollectionsBookmarkTwoTone';
import DeleteIcon from '@mui/icons-material/Delete';
import {useNavigate} from 'react-router-dom';
import SearchBar from "../../common/SearchBar.jsx";

const LibraryList = () => {
    const {user} = useAuth();
    const [libraries, setLibraries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [selectedLibrary, setSelectedLibrary] = useState(null);
    const [newLibraryName, setNewLibraryName] = useState('');
    const {enqueueSnackbar} = useSnackbar();
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState('');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [libraryToDelete, setLibraryToDelete] = useState(null);

    const protectedTitles = ['Juegos en mi colección', 'Juegos que me gustan'];

    const fetchLibraries = async (search = "") => {
        try {
            const response = await api.get('/library/', {
                params: {
                    user: user.id,
                    search: search || undefined,
                },
            });
            setLibraries(response.data.results);
        } catch (err) {
            console.error('Error fetching libraries:', err);
            enqueueSnackbar('Error al cargar las bibliotecas', {variant: 'error'});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLibraries(searchText);
    }, [user.id, searchText]);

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
                await api.patch(`/library/${selectedLibrary.id}/`, {
                    title: newLibraryName,
                });
                enqueueSnackbar('Biblioteca actualizada con éxito', {variant: 'success'});
            } else {
                await api.post('/library/', {
                    title: newLibraryName,
                    user: user.id,
                });
                enqueueSnackbar('Biblioteca creada con éxito', {variant: 'success'});
            }

            const response = await api.get('/library/', {
                params: {user: user.id},
            });
            setLibraries(response.data.results);
            handleCloseDialog();
        } catch (err) {
            console.error('Error saving library:', err);
            enqueueSnackbar('Error al guardar la librería', {variant: 'error'});
        }
    };

    const confirmDeleteLibrary = (library) => {
        if (protectedTitles.includes(library.title)) {
            enqueueSnackbar('Esta biblioteca no se puede eliminar.', {variant: 'warning'});
            return;
        }
        setLibraryToDelete(library);
        setDeleteDialogOpen(true);
    };

    const handleDeleteLibrary = async () => {
        if (!libraryToDelete) return;

        try {
            setLibraries(prev => prev.filter(lib => lib.id !== libraryToDelete.id)); // animación
            await api.delete(`/library/${libraryToDelete.id}/`);
            enqueueSnackbar('Biblioteca eliminada con éxito', {variant: 'success'});
        } catch (err) {
            console.error('Error deleting library:', err);
            enqueueSnackbar('Error al eliminar la biblioteca', {variant: 'error'});
        } finally {
            setDeleteDialogOpen(false);
            setLibraryToDelete(null);
        }
    };



    if (loading) return <Typography>Loading libraries...</Typography>;

    return (
        <Box sx={{mx: "auto", p: 2}}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box display="flex" alignItems="center">
                    <CollectionsBookmarkTwoToneIcon fontSize="large"
                                                    sx={{mr: 1, color: "primary.main"}}/>
                    <Typography variant="h4">Mis Bibliotecas</Typography>
                </Box>

                <Button variant="contained" color="primary" onClick={() => handleOpenDialog(null)}>
                    <AddIcon/> Añadir biblioteca
                </Button>
            </Box>

            <SearchBar
                placeholder="Buscar por nombre de biblioteca..."
                sx={{width: '50%'}}
                onSearch={(text) => setSearchText(text)}
            />

            <TableContainer component={Paper} sx={{borderRadius: 2, boxShadow: 2}}>
                <Table>
                    <TableHead>
                        <TableRow sx={{backgroundColor: "rgb(243,243,243)"}}>
                            <TableCell align="center" sx={{fontWeight: "bold", color: "black"}}>
                                Nombre
                            </TableCell>
                            <TableCell align="center" sx={{fontWeight: "bold", color: "black"}}>
                                Núm. juegos
                            </TableCell>
                            <TableCell align="center" sx={{fontWeight: "bold", color: "black"}}>
                                Categorías
                            </TableCell>
                            <TableCell align="center" sx={{fontWeight: "bold", color: "black"}}>
                                Etiquetas
                            </TableCell>
                            <TableCell align="center" sx={{fontWeight: "bold", color: "black"}}>
                                Acciones
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {libraries.map((library) => (
                            <TableRow key={library.id} sx={{borderBottom: "1px solid #e0e0e0"}}>
                                <TableCell align="center">{library.title}</TableCell>
                                <TableCell
                                    align="center">{library.boardgames_data.length}</TableCell>

                                <TableCell align="center">
                                    {library.categories?.map((cat, idx) => (
                                        <Chip
                                            key={`cat-${idx}`}
                                            label={cat}
                                            sx={{
                                                mx: 0.25,
                                                backgroundColor: 'primary.main',
                                                color: 'white',
                                                borderRadius: 1,
                                                fontWeight: 'bold',
                                                height: 24,
                                                px: 1,
                                            }}
                                        />

                                    ))}
                                </TableCell>
                                <TableCell align="center">
                                    {library.tags?.map((tag, idx) => (
                                        <Chip
                                            key={`tag-${idx}`}
                                            label={tag}
                                            sx={{
                                                mx: 0.25,
                                                backgroundColor: 'secondary.main',
                                                color: 'white',
                                                borderRadius: 1,
                                                fontWeight: 'bold',
                                                height: 24,
                                                px: 1,
                                            }}
                                        />

                                    ))}
                                </TableCell>
                                <TableCell align="center">
                                    <IconButton color="primary"
                                                onClick={() => navigate(`/library/${library.id}`)}>
                                        <VisibilityIcon/>
                                    </IconButton>
                                    {!protectedTitles.includes(library.title) && (
                                        <IconButton color="secondary"
                                                    onClick={() => handleOpenDialog(library)}>
                                            <EditIcon/>
                                        </IconButton>
                                    )}

                                    {!protectedTitles.includes(library.title) && (
                                        <IconButton color="error"
                                                    onClick={() => confirmDeleteLibrary(library)}>

                                            <DeleteIcon/>
                                        </IconButton>
                                    )}

                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={handleCloseDialog}>
                <DialogTitle>{selectedLibrary ? "Editar Biblioteca" : "Añadir Nueva Biblioteca"}</DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        variant="outlined"
                        label="Nombre de la biblioteca"
                        value={newLibraryName}
                        onChange={(e) => setNewLibraryName(e.target.value)}
                        margin="dense"
                        disabled={protectedTitles.includes(newLibraryName)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancelar</Button>
                    <Button onClick={handleSaveLibrary} variant="contained" color="primary">
                        Guardar
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>Eliminar Biblioteca</DialogTitle>
                <DialogContent>
                    <Typography>
                        ¿Estás seguro de que deseas eliminar la biblioteca{' '}
                        <strong>{libraryToDelete?.title}</strong>? Esta acción no se puede deshacer.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)}>Cancelar</Button>
                    <Button
                        onClick={handleDeleteLibrary}
                        variant="contained"
                        color="error"
                    >
                        Eliminar
                    </Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
};

export default LibraryList;
