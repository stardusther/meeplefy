import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import 'dayjs/locale/es';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale('es'); // Idioma español por defecto
dayjs.tz.setDefault("Europe/Madrid"); // Zona horaria por defecto

createRoot(document.getElementById('root')).render(
    // <StrictMode>
      <App />
    // </StrictMode>,
)
