import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import {meeplefyTheme} from "./themes/theme.js";
import {ThemeProvider} from '@mui/material/styles';
import {SnackbarProvider} from 'notistack';
import CssBaseline from '@mui/material/CssBaseline';
import {BrowserRouter as Router, Route, Routes, useNavigate} from 'react-router-dom';
import {Box, CircularProgress} from '@mui/material';

import {
    ExplorePage,
    GameLibrary,
    LibraryList,
    Login,
    Navbar,
    Plays,
    Signup,
    UserProfile
} from "./components";

import {AuthProvider, useAuth} from './common/AuthContext';
import ProtectedRoute from './common/ProtectedRoute';
import Sidebar from './components/Sidebar/Sidebar.jsx';
import api from './axiosConfig.js';
import GoogleOAuthCallback from "./components/Google Calendar/GoogleOAuthCallback.jsx";

function AppContent() {
    const { isAuthenticated, loading, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await api.post('/user/logout/');
        } catch (error) {
            console.error('Error al cerrar sesión', error);
        }
        localStorage.removeItem('token');
        logout();
        navigate('/login');
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: 'background.default' }}>
            {isAuthenticated && <Sidebar onLogout={handleLogout} />}
            <Box component="main" sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                {!isAuthenticated && <Navbar />}
                <Box sx={{ flexGrow: 1, px: { xs: 2, md: 4 }, pt: { xs: 2, md: 3.5 }, pb: 6 }}>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/sign-up" element={<Signup />} />
                        <Route path="/google/callback" element={<GoogleOAuthCallback/>}/>
                        <Route
                            path="/"
                            element={
                                <ProtectedRoute>
                                    <Plays/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Plays/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/profile"
                            element={
                                <ProtectedRoute>
                                    <UserProfile />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/explore"
                            element={
                                <ProtectedRoute>
                                    <ExplorePage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/library"
                            element={
                                <ProtectedRoute>
                                    <LibraryList />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/library/:libraryId"
                            element={
                                <ProtectedRoute>
                                    <GameLibrary />
                                </ProtectedRoute>
                            }
                        />
                    </Routes>
                </Box>
            </Box>
        </Box>
    );
}

function App() {
    return (
        <ThemeProvider theme={meeplefyTheme}>
            <CssBaseline />
            <AuthProvider>
                <SnackbarProvider maxSnack={3} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                    <Router>
                        <AppContent />
                    </Router>
                </SnackbarProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
