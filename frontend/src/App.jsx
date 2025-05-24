import '@fontsource/inter/500.css';
import {meeplefyTheme} from "./themes/theme.js";
import {ThemeProvider} from '@mui/material/styles';
import {SnackbarProvider} from 'notistack';
import CssBaseline from '@mui/material/CssBaseline';
import {BrowserRouter as Router, Route, Routes} from 'react-router-dom';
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
import GoogleOAuthCallback from "./components/Google Calendar/GoogleOAuthCallback.jsx";

function AppContent() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: 'background.default' }}>
            <Box component="main" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                {/*{isAuthenticated && <Navbar />}*/}
                <Navbar />
                <Box sx={{ flexGrow: 1, p: 3 }}>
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
