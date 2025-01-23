import '@fontsource/inter/500.css';
import { meeplefyTheme } from "./themes/theme.js";
import { ThemeProvider } from '@mui/material/styles';
import { SnackbarProvider } from 'notistack';
import CssBaseline from '@mui/material/CssBaseline';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';

import { Login, Dashboard, Navbar, Signup, UserProfile, ExplorePage, LibraryList, GameLibrary } from "./components";
import { AuthProvider } from './common/AuthContext';
import Sidebar from "./components/Sidebar/Sidebar.jsx";

function App() {

    return (
        <ThemeProvider theme={meeplefyTheme}>
            <CssBaseline />
            <AuthProvider>
                <SnackbarProvider maxSnack={3} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                    <Router>
                        <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: 'background.default' }}>
                            <Sidebar />
                            <Box component="main" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                <Navbar />
                                <Box sx={{ flexGrow: 1, p: 3 }}>
                                    <Routes>
                                        <Route path="/" element={<Login />} />
                                        <Route path="/login" element={<Login />} />
                                        <Route path="/sign-up" element={<Signup />} />
                                        <Route path="/dashboard" element={<Dashboard />} />
                                        <Route path="/profile" element={<UserProfile />} />
                                        <Route path="/explore" element={<ExplorePage />} />
                                        <Route path="/library" element={<LibraryList />} />
                                        <Route path="/library/:libraryId" element={<GameLibrary />} />
                                    </Routes>
                                </Box>
                            </Box>
                        </Box>
                    </Router>
                </SnackbarProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
