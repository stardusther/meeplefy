import { createTheme } from '@mui/material/styles';

// Meeplefy palette: the original light blue background, with a dark navy
// sidebar and buttons, and white cards on top.
export const colors = {
    background: '#b7d0e5',
    navy: '#1e3245',
    navyLight: '#2a4359',
    navyHover: '#2c4a64',
    accent: '#81a2b9',
    ink: '#18232e',
    muted: '#667788',
    subtle: '#47596b',
    surface: '#f2f6fa',
    surfaceAlt: '#eef3f8',
    win: '#1f8a4c',
    winBg: '#e3f6ea',
    dice: { 4: '#f39c12', 6: '#2ecc71', 8: '#3498db', 10: '#9b59b6', 12: '#1abc9c', 20: '#e74c3c' },
};

const theme = createTheme({
    palette: {
        primary: { main: colors.navy, light: colors.accent, contrastText: '#fff' },
        secondary: { main: colors.accent },
        neutral: { main: '#d5d7dc', light: '#aba7a7' },
        custom: { main: '#ffffff' },
        text: { primary: colors.ink, secondary: colors.muted },
        background: { default: colors.background, paper: '#ffffff' },
        success: { main: colors.win },
    },
    typography: {
        fontFamily: 'Inter, system-ui, sans-serif',
        h1: { fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em' },
        h2: { fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em' },
        h3: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em' },
        h4: { fontSize: '1.625rem', fontWeight: 700, letterSpacing: '-0.02em' },
        h5: { fontSize: '1.125rem', fontWeight: 700 },
        h6: { fontSize: '0.9375rem', fontWeight: 600 },
        p: { fontSize: '0.85rem', lineHeight: '1.5' },
        button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 12 },
    components: {
        MuiCard: {
            defaultProps: { elevation: 0 },
            styleOverrides: {
                root: { borderRadius: 18, boxShadow: '0 1px 2px rgba(24,35,46,.06)' },
            },
        },
        MuiPaper: {
            styleOverrides: { rounded: { borderRadius: 18 } },
        },
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
                root: { borderRadius: 12, padding: '9px 16px' },
                containedPrimary: { '&:hover': { backgroundColor: colors.navyHover } },
            },
        },
        MuiDialog: {
            styleOverrides: { paper: { borderRadius: 18 } },
        },
        MuiOutlinedInput: {
            styleOverrides: { root: { borderRadius: 12 } },
        },
    },
});

export const meeplefyTheme = theme;
