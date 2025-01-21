import '@fontsource/inter/500.css';
// import './App.css';
import {meeplefyTheme} from "./themes/theme.js";
import {ThemeProvider} from '@mui/material/styles'; // Importar ThemeProvider y createTheme
import { SnackbarProvider } from 'notistack'; // Importa el proveedor de notificaciones
import CssBaseline from '@mui/material/CssBaseline'; // Para el reset de CSS predeterminado de MUI
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import { Box } from '@mui/material';

import { Login, Dashboard, Navbar, Signup, UserProfile, ExplorePage, GameLibrary} from "./components";
import { AuthProvider } from './common/AuthContext';
import background from "./media/background3.jpg";
import Sidebar from "./components/Sidebar/Sidebar.jsx";


function App() {

    return (
        <>
        <div
          style={{
            backgroundImage: `url(${background})`,
            backgroundRepeat: 'repeat',
            backgroundSize: 'auto',
            backgroundPosition: 'top left', // Alinea el inicio del fondo en la esquina superior izquierda
            minHeight: '100vh',         // Asegura que cubra al menos el 100% de la altura de la pantalla
            width: '100%',              // Ocupa el ancho completo de la pantalla
          }}
        >
            <ThemeProvider theme={meeplefyTheme}>
                <CssBaseline/> {/* Reset CSS global de Material UI */}
                <AuthProvider>
                    <SnackbarProvider maxSnack={3} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                    <Router>
                        <Box sx={{ display: 'flex' }}>
                            <Sidebar />
                            <Box component="main" sx={{ flexGrow: 1 }}>
                                <Navbar />
                                <Routes>
                                    <Route path="/" element={<Login/>}/>
                                    <Route path="/login" element={<Login/>}/>
                                    <Route path="/sign-up" element={<Signup/>}/>
                                    <Route path="/dashboard" element={<Dashboard/>}/>
                                    <Route path="/profile" element={<UserProfile/>}/>
                                    <Route path="/explore" element={<ExplorePage/>}/>
                                    <Route path="/library" element={<GameLibrary/>}/>
                                </Routes>
                            </Box>
                        </Box>
                    </Router>
                    </SnackbarProvider>
                </AuthProvider>
            </ThemeProvider>
        </div>
        </>
    )
}

export default App
