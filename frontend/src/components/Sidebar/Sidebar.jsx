import {useEffect, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {Box, ListItemIcon, Menu, MenuItem, Typography} from '@mui/material';
import SpaceDashboardOutlinedIcon from '@mui/icons-material/SpaceDashboardOutlined';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import CollectionsBookmarkOutlinedIcon from '@mui/icons-material/CollectionsBookmarkOutlined';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LogoutIcon from '@mui/icons-material/Logout';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';

import api from '../../axiosConfig.js';
import {useAuth} from '../../common/AuthContext';
import UserAvatar from '../Users/UserAvatar.jsx';
import {colors} from '../../themes/theme.js';

export const SIDEBAR_WIDTH = 240;

// Libraries the app creates for every user; they are listed on the Library page.
const AUTOMATIC_LIBRARIES = ['Juegos en mi colección', 'Juegos que me gustan'];

const NAV = [
    {label: 'Tablero', path: '/dashboard', icon: SpaceDashboardOutlinedIcon, match: (p) => p === '/' || p.startsWith('/dashboard')},
    {label: 'Explorar', path: '/explore', icon: ExploreOutlinedIcon, match: (p) => p.startsWith('/explore')},
    {label: 'Biblioteca', path: '/library', icon: CollectionsBookmarkOutlinedIcon, match: (p) => p === '/library'},
];

const linkSx = (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
    px: 1.5,
    py: 1.25,
    borderRadius: '10px',
    color: active ? colors.ink : 'inherit',
    backgroundColor: active ? colors.background : 'transparent',
    fontWeight: active ? 600 : 500,
    fontSize: 15,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    transition: 'background-color .15s, color .15s',
    '&:hover': active ? {} : {backgroundColor: colors.navyLight, color: '#fff'},
    '& svg': {fontSize: 21, flexShrink: 0},
});

function Sidebar({onLogout}) {
    const {user} = useAuth();
    const {pathname} = useLocation();
    const navigate = useNavigate();
    const [libraries, setLibraries] = useState([]);
    const [menuAnchor, setMenuAnchor] = useState(null);

    useEffect(() => {
        if (!user) return;
        api.get('/library/', {params: {user: user.id}})
            .then((res) => setLibraries((res.data.results || res.data).filter((l) => !AUTOMATIC_LIBRARIES.includes(l.title))))
            .catch(() => setLibraries([]));
    }, [user, pathname]);

    return (
        <Box
            component="aside"
            sx={{
                width: SIDEBAR_WIDTH,
                flexShrink: 0,
                position: 'sticky',
                top: 0,
                height: '100vh',
                backgroundColor: colors.navy,
                color: '#c9d8e6',
                px: 2,
                py: 3,
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5,
            }}
        >
            <Box component={Link} to="/dashboard"
                 sx={{display: 'flex', alignItems: 'center', gap: 1.25, px: 1.25, pb: 2.75, color: '#fff', textDecoration: 'none'}}>
                <Box component="img" src="/favicon.svg" alt="" sx={{width: 34, height: 34}}/>
                <Typography sx={{fontWeight: 800, fontSize: 22, letterSpacing: '-0.02em'}}>Meeplefy</Typography>
            </Box>

            {NAV.map(({label, path, icon: Icon, match}) => (
                <Box key={path} component={Link} to={path} sx={linkSx(match(pathname))}>
                    <Icon/>{label}
                </Box>
            ))}

            {libraries.length > 0 && (
                <>
                    <Typography sx={{fontSize: 11, textTransform: 'uppercase', letterSpacing: '.12em', color: '#7e93a7', px: 1.5, pt: 2.25, pb: 0.75}}>
                        Mis bibliotecas
                    </Typography>
                    <Box sx={{overflowY: 'auto', minHeight: 0, display: 'flex', flexDirection: 'column', gap: 0.5}}>
                        {libraries.map((lib) => (
                            <Box key={lib.id} component={Link} to={`/library/${lib.id}`} title={lib.title}
                                 sx={linkSx(pathname === `/library/${lib.id}`)}>
                                <BookmarkBorderIcon/>{lib.title}
                            </Box>
                        ))}
                    </Box>
                </>
            )}

            {user && (
                <Box
                    component="button"
                    onClick={(e) => setMenuAnchor(e.currentTarget)}
                    sx={{
                        mt: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25,
                        p: 1.5,
                        border: 0,
                        borderRadius: '12px',
                        backgroundColor: colors.navyLight,
                        color: '#fff',
                        cursor: 'pointer',
                        textAlign: 'left',
                        font: 'inherit',
                        '&:hover': {backgroundColor: colors.navyHover},
                    }}
                >
                    <UserAvatar imageUrl={user.picture} userName={user.first_name || user.username} userIdentifier={user.email} size={36}/>
                    <Box sx={{minWidth: 0, flex: 1}}>
                        <Typography noWrap sx={{fontSize: 15, fontWeight: 500}}>{user.first_name || user.username || 'Mi cuenta'}</Typography>
                        <Typography noWrap sx={{fontSize: 12, color: '#8fa5b8'}}>{user.email}</Typography>
                    </Box>
                    <UnfoldMoreIcon sx={{fontSize: 18, color: '#8fa5b8'}}/>
                </Box>
            )}

            <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={() => setMenuAnchor(null)}
                anchorOrigin={{vertical: 'top', horizontal: 'left'}}
                transformOrigin={{vertical: 'bottom', horizontal: 'left'}}
                slotProps={{paper: {sx: {width: SIDEBAR_WIDTH - 32, mt: -1}}}}
            >
                <MenuItem onClick={() => { setMenuAnchor(null); navigate('/profile'); }}>
                    <ListItemIcon><PersonOutlineIcon fontSize="small"/></ListItemIcon>Perfil
                </MenuItem>
                <MenuItem onClick={() => { setMenuAnchor(null); onLogout(); }}>
                    <ListItemIcon><LogoutIcon fontSize="small"/></ListItemIcon>Cerrar sesión
                </MenuItem>
            </Menu>
        </Box>
    );
}

export default Sidebar;
