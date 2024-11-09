import '@fontsource/inter/500.css';
// import './App.css';
import {meeplefyTheme} from "./themes/theme.js";
import {ThemeProvider} from '@mui/material/styles'; // Importar ThemeProvider y createTheme
import CssBaseline from '@mui/material/CssBaseline'; // Para el reset de CSS predeterminado de MUI
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';

import { Login, Dashboard, Navbar, Signup, UserProfile} from "./components";
import { AuthProvider } from './common/AuthContext';
import background from "./media/background2.avif";


function App() {

    return (
        <>
        {/*<div style={{ backgroundImage: `url(${background})` }}>*/}
            <ThemeProvider theme={meeplefyTheme}>
                <CssBaseline/> {/* Reset CSS global de Material UI */}
                <AuthProvider>
                    <Router>
                        <Navbar/>

                        <Routes>
                            <Route path="/" element={<Login/>}/>
                            <Route path="/login" element={<Login/>}/>
                            <Route path="/sign-up" element={<Signup/>}/>
                            <Route path="/dashboard" element={<Dashboard/>}/>
                            <Route path="/profile" element={<UserProfile/>}/>

                        </Routes>
                    </Router>
                </AuthProvider>
            </ThemeProvider>
        {/*</div>*/}
        </>
    )
}

export default App
