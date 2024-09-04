import '@fontsource/inter/500.css';
// import './App.css';
import { meeplefyTheme } from "./themes/theme.js";
import { ThemeProvider } from '@mui/material/styles'; // Importar ThemeProvider y createTheme
import CssBaseline from '@mui/material/CssBaseline'; // Para el reset de CSS predeterminado de MUI

import LoginForm from "./components/Login/Login2.jsx";
import Navbar from "./components/Navbar/Navbar.jsx";


function App() {

    return (
        <ThemeProvider theme={meeplefyTheme}>
            <CssBaseline/> {/* Reset CSS global de Material UI */}
            <Navbar/>
            <LoginForm/>
        </ThemeProvider>
    )
}

export default App
