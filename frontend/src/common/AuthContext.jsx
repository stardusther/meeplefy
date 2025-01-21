import { createContext, useContext, useState, useEffect } from 'react';
import api from "../axiosConfig.js";
import { useSnackbar } from 'notistack';

// Create a context to store authentication data
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null); // User data
    const [loading, setLoading] = useState(true);  // Loading state
    const { enqueueSnackbar } = useSnackbar();

    // Check if the user is already authenticated
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setIsAuthenticated(true);
            fetchUserData(); // Get user data if the user is authenticated
        } else {
            setLoading(false); // Si no hay token, deja de cargar
        }
    }, []);

    const login = (token) => {
        localStorage.setItem('token', token);
        setIsAuthenticated(true);
        fetchUserData(); // Get user data after login
        enqueueSnackbar('User logged in successfully!', { variant: 'success' });
    };

    const logout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setUser(null);  // Clear user data
        enqueueSnackbar('User logged out successfully!', { variant: 'success' });
    };

    // Fetch the current user's data from the API
     const fetchUserData = async () => {
        try {
            const response = await api.get('user/current_user');
            setUser(response.data);
            enqueueSnackbar('User data retrieved successfully!', { variant: 'success' });

        } catch (error) {
            enqueueSnackbar('Failed to load libraries. Please try again.', { variant: 'error' });
            console.error("Error al cargar los datos del usuario:", error);
            logout(); // Si hay un error, cierra sesión para eliminar el token inválido
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthContext.Provider  value={{ isAuthenticated, user, setUser, login, logout, loading, setLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

// Hook to use the Auth context in components
export const useAuth = () => {
    return useContext(AuthContext);
};
