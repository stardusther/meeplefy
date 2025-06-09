// import { extendTheme } from '@mui/joy/styles';
import { createTheme } from '@mui/material/styles';

// Crear un tema personalizado
// const theme = extendTheme({
//   colorSchemes: {
//     light: {
//       palette: {
//         primary: {
//           // Ajusta los colores principales de tu tema
//           400: '#92ADA4',
//           500: '#719883',  // Color primario
//           600: '#66b990',
//           700: '#4a8d6e',
//         },
//         neutral: {
//           // Colores neutrales
//           500: '#d5d7dc',  // Texto principal
//           200: '#aba7a7',  // Color de fondo neutral
//         },
//         background: {
//           body: '#E8EEE7',  // Color de fondo del body
//         },
//       },
//     },
//     dark: {
//       palette: {
//         primary: {
//           500: '#90CAF9',
//         },
//         background: {
//           body: '#121212',  // Fondo oscuro
//         },
//       },
//     },
//   },
// });

const theme = createTheme({
  palette: {
    primary: {
        main: '#81a2b9', // Color principal personalizado
    },
    secondary: {
      main: '#d5d7dc', // Color secundario personalizado
    },
    neutral: {
        main: '#d5d7dc', // Color de texto principal
        light: '#aba7a7', // Color de fondo neutral
    },
    custom: {
        main: '#ffffff', // Color blanco
    },
    background: {
        default: '#b7d0e5', // Color de fondo del body
      paper: '#ffffff',   // Color de fondo de los componentes
    },
  },
  typography: {
    fontFamily: 'Inter, open-sans', // Tipografía personalizada
    h1: {
      fontSize: '2.5rem',
      fontWeight: 'bold',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 'bold',
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 'bold',
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      letterSpacing: '0.05em',
    },
    p: {
        fontSize: '0.85rem',
        lineHeight: '1.5',
    },
    button: {
      textTransform: 'none', // Evitar que el texto del botón esté en mayúsculas
    },
  },
  shape: {
    borderRadius: 5, // Configuración de borderRadius global
  },
});

export const meeplefyTheme = theme;
