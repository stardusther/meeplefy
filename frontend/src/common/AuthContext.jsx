import { createContext, useContext, useState, useEffect } from 'react';
import api from "../axiosConfig.js";
import { useSnackbar } from 'notistack';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const { enqueueSnackbar } = useSnackbar();
    const [token, setToken] = useState(localStorage.getItem('token'));

    // Comprobar el token y obtener datos del usuario al montar el contexto
    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem('token');
            setToken(token);

            if (token) {
                try {
                    await fetchUserData();
                    setIsAuthenticated(true);
                } catch (err) {
                    console.error('Error initializing authentication:', err);
                    handleLogout();
                }
            }
            setLoading(false);
        };

        initializeAuth();
    }, []);

    const login = async (token) => {
        localStorage.setItem('token', token);
        setToken(token);

        setLoading(true);
        try {
            await fetchUserData();
            setIsAuthenticated(true);
            enqueueSnackbar('User logged in successfully!', { variant: 'success' });
        } catch (error) {
            enqueueSnackbar('Failed to fetch user data.', { variant: 'error' });
            handleLogout();
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        handleLogout();
        enqueueSnackbar('User logged out successfully!', { variant: 'success' });
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setIsAuthenticated(false);
        setUser(null);
    };

    const fetchUserData = async () => {
        try {
            const response = await api.get('user/current_user');
            setUser(response.data);
        } catch (error) {
            console.error("Error fetching user data:", error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider
            value={{isAuthenticated, user, setUser, login, logout, loading, token}}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
