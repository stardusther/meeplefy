import { useEffect, useState } from 'react';
import api from "../../axiosConfig.js";
import { Box, Typography, Grid } from '@mui/material';

import GameCard from "./GameCard.jsx";
import { useAuth } from "../../common/AuthContext.jsx";

const GameLibrary = () => {
    const [userLibraries, setUserLibraries] = useState([]); // Todas las bibliotecas del usuario
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        // Llamada al backend
        const fetchUserLibraries = async () => {
            try {
                const response = await api.get('/library/', {
                    params: { user: user.id },
                });
                console.log(response);
                setUserLibraries(response.data.results); // Guardamos todas las bibliotecas
            } catch (err) {
                setError('Error fetching user libraries');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchUserLibraries();
    }, [user.id]);

    if (loading) {
        return <Typography variant="h6">Loading libraries...</Typography>;
    }

    if (error) {
        return <Typography variant="h6" color="error">{error}</Typography>;
    }

    return (
        <Box sx={{ p: 4 }}>
            {userLibraries.length === 0 && (
                <Typography variant="body1">No hay bibliotecas disponibles.</Typography>
            )}

            {userLibraries.map((library) => (
                <Box key={library.id} sx={{ mb: 6 }}>
                    {/* Nombre de la biblioteca */}
                    <Typography variant="h4" gutterBottom>
                        {library.name}
                    </Typography>

                    {/* Grid de juegos en la biblioteca */}
                    <Grid container spacing={2}>
                        {library.boardgames_data.map((game) => (
                            <Grid item xs={12} sm={6} md={4} lg={3} key={game.id}>
                                <GameCard game={game} height={300} />
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            ))}
        </Box>
    );
};

export default GameLibrary;
