import {useEffect, useState} from 'react';
import {
    Box,
    Button,
    Card,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    InputAdornment,
    ListItemIcon,
    Menu,
    MenuItem,
    TextField,
    Typography
} from '@mui/material';
import {useNavigate} from 'react-router-dom';
import {useSnackbar} from 'notistack';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CollectionsBookmarkOutlinedIcon from '@mui/icons-material/CollectionsBookmarkOutlined';

import {useAuth} from '../../common/AuthContext';
import api from '../../axiosConfig';
import PageHeader from '../../common/PageHeader.jsx';
import {colors} from '../../themes/theme.js';

// Libraries the app creates for every user: they can't be renamed or deleted.
export const AUTOMATIC_LIBRARIES = ['Juegos en mi colección', 'Juegos que me gustan'];

export const searchFieldSx = {
    width: {xs: '100%', sm: 280},
    '& .MuiOutlinedInput-root': {backgroundColor: 'rgba(255,255,255,.85)', '& fieldset': {border: 0}},
    '& .Mui-focused': {backgroundColor: '#fff', boxShadow: `0 0 0 2px ${colors.accent}`},
};

const Mosaic = ({games}) => {
    const covers = games.map((g) => g.boardgame_data?.image).filter(Boolean).slice(0, 4);
    if (covers.length === 0) {
        return (
            <Box sx={{aspectRatio: '1', borderRadius: '12px', backgroundColor: colors.surface, display: 'grid', placeItems: 'center', color: colors.accent}}>
                <CollectionsBookmarkOutlinedIcon sx={{fontSize: 44}}/>
            </Box>
        );
    }
    const tiles = Array.from({length: 4}, (_, i) => covers[i % covers.length]);
    return (
        <Box sx={{display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: '3px', borderRadius: '12px', overflow: 'hidden', aspectRatio: '1'}}>
            {tiles.map((src, i) => (
                <Box key={i} component="img" src={src} alt="" loading="lazy" sx={{width: '100%', height: '100%', minHeight: 0, objectFit: 'cover', display: 'block'}}/>
            ))}
        </Box>
    );
};

const LibraryList = () => {
    const {user} = useAuth();
    const {enqueueSnackbar} = useSnackbar();
    const navigate = useNavigate();

    const [libraries, setLibraries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState('');

    const [editing, setEditing] = useState(null); // {library|null} when the name dialog is open
    const [libraryName, setLibraryName] = useState('');
    const [toDelete, setToDelete] = useState(null);
    const [menu, setMenu] = useState(null); // {anchor, library}

    const fetchLibraries = async (search = '') => {
        try {
            const response = await api.get('/library/', {params: {user: user.id, search: search || undefined}});
            setLibraries(response.data.results);
        } catch (err) {
            console.error('Error fetching libraries:', err);
            enqueueSnackbar('Error al cargar las bibliotecas', {variant: 'error'});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => fetchLibraries(searchText), 250);
        return () => clearTimeout(timer);
    }, [user.id, searchText]);

    // Automatic libraries first, then the rest in their original order.
    const sorted = [...libraries].sort((a, b) =>
        (AUTOMATIC_LIBRARIES.includes(b.title) ? 1 : 0) - (AUTOMATIC_LIBRARIES.includes(a.title) ? 1 : 0));
    const totalGames = new Set(libraries.flatMap((l) => l.boardgames_data.map((g) => g.boardgame))).size;

    const openNameDialog = (library) => {
        setEditing({library});
        setLibraryName(library ? library.title : '');
    };

    const handleSaveLibrary = async () => {
        const title = libraryName.trim();
        if (!title) return;
        try {
            if (editing.library) {
                await api.patch(`/library/${editing.library.id}/`, {title});
                enqueueSnackbar('Biblioteca actualizada', {variant: 'success'});
            } else {
                await api.post('/library/', {title, user: user.id});
                enqueueSnackbar('Biblioteca creada', {variant: 'success'});
            }
            setEditing(null);
            fetchLibraries(searchText);
        } catch (err) {
            console.error('Error saving library:', err);
            enqueueSnackbar('Error al guardar la biblioteca', {variant: 'error'});
        }
    };

    const handleDeleteLibrary = async () => {
        if (!toDelete) return;
        try {
            await api.delete(`/library/${toDelete.id}/`);
            setLibraries((prev) => prev.filter((lib) => lib.id !== toDelete.id));
            enqueueSnackbar('Biblioteca eliminada', {variant: 'success'});
        } catch (err) {
            console.error('Error deleting library:', err);
            enqueueSnackbar('Error al eliminar la biblioteca', {variant: 'error'});
        } finally {
            setToDelete(null);
        }
    };

    return (
        <Box>
            <PageHeader
                title="Biblioteca"
                subtitle={loading ? ' ' : `${libraries.length} ${libraries.length === 1 ? 'biblioteca' : 'bibliotecas'} · ${totalGames} juegos`}
            >
                <TextField
                    size="small"
                    placeholder="Buscar bibliotecas…"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    InputProps={{startAdornment: <InputAdornment position="start"><SearchIcon sx={{color: colors.muted}}/></InputAdornment>}}
                    sx={searchFieldSx}
                />
                <Button variant="contained" startIcon={<AddIcon/>} onClick={() => openNameDialog(null)} sx={{whiteSpace: 'nowrap'}}>
                    Nueva biblioteca
                </Button>
            </PageHeader>

            {loading ? (
                <Box sx={{display: 'flex', justifyContent: 'center', py: 8}}><CircularProgress/></Box>
            ) : sorted.length === 0 ? (
                <Typography sx={{color: colors.subtle}}>
                    {searchText ? 'No hay bibliotecas con ese nombre.' : 'Todavía no tienes bibliotecas.'}
                </Typography>
            ) : (
                <Box sx={{display: 'grid', gap: 2, gridTemplateColumns: {xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)', lg: 'repeat(5, 1fr)'}}}>
                    {sorted.map((library) => {
                        const automatic = AUTOMATIC_LIBRARIES.includes(library.title);
                        const count = library.boardgames_data.length;
                        return (
                            <Card key={library.id} onClick={() => navigate(`/library/${library.id}`)}
                                  sx={{p: 1.75, cursor: 'pointer', transition: 'transform .18s, box-shadow .18s',
                                      '&:hover': {transform: 'translateY(-3px)', boxShadow: '0 12px 28px rgba(24,35,46,.12)'}}}>
                                <Mosaic games={library.boardgames_data}/>
                                <Box sx={{display: 'flex', alignItems: 'flex-start', gap: 0.5, mt: 1.25}}>
                                    <Box sx={{minWidth: 0, flex: 1, px: 0.5}}>
                                        <Typography noWrap title={library.title} sx={{fontWeight: 600, fontSize: 14}}>{library.title}</Typography>
                                        <Typography sx={{color: colors.muted, fontSize: 13}}>
                                            {count} {count === 1 ? 'juego' : 'juegos'}
                                            {automatic && (
                                                <Box component="span" sx={{ml: 1, fontSize: 10, fontWeight: 600, backgroundColor: colors.surfaceAlt, px: 0.9, py: 0.25, borderRadius: 99}}>
                                                    Automática
                                                </Box>
                                            )}
                                        </Typography>
                                    </Box>
                                    {!automatic && (
                                        <IconButton size="small" aria-label={`Opciones de ${library.title}`}
                                                    onClick={(e) => { e.stopPropagation(); setMenu({anchor: e.currentTarget, library}); }}>
                                            <MoreHorizIcon fontSize="small"/>
                                        </IconButton>
                                    )}
                                </Box>
                            </Card>
                        );
                    })}
                </Box>
            )}

            <Menu anchorEl={menu?.anchor} open={!!menu} onClose={() => setMenu(null)}>
                <MenuItem onClick={() => { openNameDialog(menu.library); setMenu(null); }}>
                    <ListItemIcon><EditOutlinedIcon fontSize="small"/></ListItemIcon>Cambiar nombre
                </MenuItem>
                <MenuItem onClick={() => { setToDelete(menu.library); setMenu(null); }} sx={{color: 'error.main'}}>
                    <ListItemIcon><DeleteOutlineIcon fontSize="small" color="error"/></ListItemIcon>Eliminar
                </MenuItem>
            </Menu>

            <Dialog open={!!editing} onClose={() => setEditing(null)} fullWidth maxWidth="xs">
                <DialogTitle>{editing?.library ? 'Cambiar nombre' : 'Nueva biblioteca'}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        fullWidth
                        label="Nombre de la biblioteca"
                        value={libraryName}
                        onChange={(e) => setLibraryName(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSaveLibrary(); }}
                        margin="dense"
                    />
                </DialogContent>
                <DialogActions sx={{px: 3, pb: 2}}>
                    <Button onClick={() => setEditing(null)} color="inherit">Cancelar</Button>
                    <Button onClick={handleSaveLibrary} variant="contained" disabled={!libraryName.trim()}>Guardar</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={!!toDelete} onClose={() => setToDelete(null)} maxWidth="xs">
                <DialogTitle>¿Eliminar «{toDelete?.title}»?</DialogTitle>
                <DialogContent>
                    <Typography sx={{color: colors.subtle}}>
                        Se borra la biblioteca, no los juegos. Esta acción no se puede deshacer.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{px: 3, pb: 2}}>
                    <Button onClick={() => setToDelete(null)} color="inherit">Cancelar</Button>
                    <Button onClick={handleDeleteLibrary} variant="contained" color="error">Eliminar</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default LibraryList;
