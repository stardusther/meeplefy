import { createContext, useContext, useState, useEffect } from 'react';
import api from "../axiosConfig.js";
import { useSnackbar } from 'notistack';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const { enqueueSnackbar } = useSnackbar();

    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    setIsAuthenticated(true);
                    await fetchUserData(); // Recupera los datos del usuario si hay un token
                } catch (err) {
                    console.error('Error initializing authentication:', err);
                    handleLogout(); // Limpia el estado si ocurre un error
                }
            }

            setLoading(false); // Si no hay token, deja de cargar
        };

        initializeAuth();
    }, []);

    const login = (token) => {
        localStorage.setItem('token', token);
        setIsAuthenticated(true);
        fetchUserData(); // Recupera los datos del usuario después de iniciar sesión
        enqueueSnackbar('User logged in successfully!', { variant: 'success' });
    };

    const logout = () => {
        handleLogout();
        enqueueSnackbar('User logged out successfully!', { variant: 'success' });
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setUser(null);
        setLoading(false);
    };

    const fetchUserData = async () => {
        console.log('Fetching user data');
        try {
            const response = await api.get('user/current_user'); // Asegúrate de usar await
            setUser(response.data);
            console.log('User set as', response.data);
        } catch (error) {
            console.error("Error fetching user data:", error);
            throw error; // Lanza un error si no se puede recuperar el usuario
        } finally {
            setLoading(false);
        }
    };


    return (
        <AuthContext.Provider value={{ isAuthenticated, user, setUser, login, logout, loading, setLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    //
    // const { user, fetchUserData } = context;
    //
    // useEffect(() => {
    //     if (!user) {
    //         console.log('No user found, fetching user data...');
    //         fetchUserData();
    //     }
    // }, [user, fetchUserData]);

    return context;
};
