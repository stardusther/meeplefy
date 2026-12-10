import {useEffect, useState} from 'react';
import api from "../../axiosConfig.js";
import {Box, Button, CircularProgress, InputAdornment, TextField, Typography} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

import GameSection from "./GameSection.jsx";
import PageHeader from "../../common/PageHeader.jsx";
import {colors} from '../../themes/theme.js';

const results = (res) => res.data.results ?? res.data ?? [];

const ExplorePage = () => {
    const [sections, setSections] = useState({popular: [], random: [], thisYear: []});
    const [catalogSize, setCatalogSize] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState(null);
    const [searching, setSearching] = useState(false);

    const [recommended, setRecommended] = useState(null);
    const [recommendedLoading, setRecommendedLoading] = useState(false);
    const [recommendedError, setRecommendedError] = useState(false);

    useEffect(() => {
        Promise.allSettled([
            api.get('/boardgame/get_most_played_games'),
            api.get('/boardgame/get_random_games'),
            api.get('/boardgame/get_newly_added_games'),
            api.get('/boardgame/', {params: {limit: 1}}),
        ]).then(([popular, random, thisYear, catalog]) => {
            const ok = (r) => (r.status === 'fulfilled' ? results(r.value) : []);
            setSections({popular: ok(popular), random: ok(random), thisYear: ok(thisYear)});
            if (catalog.status === 'fulfilled') setCatalogSize(catalog.value.data.count ?? null);
            if ([popular, random, thisYear].every((r) => r.status === 'rejected')) setError('No se han podido cargar los juegos.');
            setLoading(false);
        });
    }, []);

    // Search as the user types, after a short pause.
    useEffect(() => {
        const query = searchQuery.trim();
        if (query.length < 2) {
            setSearchResults(null);
            return;
        }
        setSearching(true);
        const timer = setTimeout(async () => {
            try {
                const res = await api.get('/boardgame/', {params: {search: query, limit: 20}});
                setSearchResults(results(res));
            } catch (err) {
                console.error('Error searching games', err);
                setSearchResults([]);
            } finally {
                setSearching(false);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const fetchRecommendations = async () => {
        setRecommendedLoading(true);
        setRecommendedError(false);
        try {
            const res = await api.get('/boardgame/get_user_recommended_games');
            setRecommended(res.data || []);
        } catch (err) {
            console.error('Error fetching recommendations', err);
            setRecommended([]);
            setRecommendedError(true);
        } finally {
            setRecommendedLoading(false);
        }
    };

    return (
        <Box>
            <PageHeader
                title="Explorar"
                subtitle={catalogSize ? `${catalogSize.toLocaleString('es-ES')} juegos en el catálogo` : 'Descubre tu próximo juego'}
            >
                <TextField
                    placeholder="Buscar juegos…"
                    size="small"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                        startAdornment: <InputAdornment position="start"><SearchIcon sx={{color: colors.muted}}/></InputAdornment>,
                        endAdornment: searching ? <CircularProgress size={16}/> : null,
                    }}
                    sx={{
                        width: {xs: '100%', sm: 300},
                        '& .MuiOutlinedInput-root': {backgroundColor: 'rgba(255,255,255,.85)', '& fieldset': {border: 0}},
                        '& .Mui-focused': {backgroundColor: '#fff', boxShadow: `0 0 0 2px ${colors.accent}`},
                    }}
                />
            </PageHeader>

            {searchResults !== null && (
                <GameSection
                    title={`Resultados de «${searchQuery.trim()}»`}
                    games={searchResults}
                    empty={<Typography sx={{color: colors.subtle}}>No hay juegos con ese nombre.</Typography>}
                />
            )}

            <Box sx={{mt: searchResults !== null ? 3.5 : 0, display: 'flex', alignItems: 'center', gap: 2.25, flexWrap: 'wrap',
                p: {xs: 2.25, md: 2.75}, borderRadius: '18px', color: '#fff',
                background: `linear-gradient(120deg, ${colors.navy}, #33536f)`}}>
                <AutoAwesomeIcon sx={{fontSize: 34, color: '#f6c344'}}/>
                <Box sx={{flex: 1, minWidth: 220}}>
                    <Typography sx={{fontWeight: 700}}>Recomendaciones para ti</Typography>
                    <Typography sx={{color: '#c9d8e6', fontSize: 14, mt: 0.25}}>
                        Basadas en lo que tienes, lo que te gusta y a qué juegas más.
                    </Typography>
                </Box>
                <Button variant="contained" onClick={fetchRecommendations} disabled={recommendedLoading}
                        sx={{backgroundColor: colors.background, color: colors.ink, '&:hover': {backgroundColor: '#fff'}}}>
                    {recommendedLoading ? 'Buscando…' : recommended ? 'Actualizar' : 'Ver recomendaciones'}
                </Button>
            </Box>

            {recommended !== null && (
                <GameSection
                    title="Nuestra selección para ti"
                    games={recommended}
                    empty={
                        <Typography sx={{color: colors.subtle}}>
                            {recommendedError
                                ? 'No se han podido cargar las recomendaciones. Prueba de nuevo más tarde.'
                                : 'Aún no podemos recomendarte juegos. Marca algunos como «Me gusta» o «Lo tengo» y vuelve a probar.'}
                        </Typography>
                    }
                />
            )}

            {loading ? (
                <Box sx={{display: 'flex', justifyContent: 'center', py: 8}}><CircularProgress/></Box>
            ) : error ? (
                <Typography sx={{mt: 4}} color="error">{error}</Typography>
            ) : (
                <>
                    <GameSection title="Populares hoy" subtitle="Lo más jugado en Meeplefy" games={sections.popular}/>
                    <GameSection title="Serendipia" subtitle="Juegos al azar para descubrir" games={sections.random}/>
                    <GameSection title="Publicados este año" subtitle="Novedades del catálogo" games={sections.thisYear}/>
                </>
            )}
        </Box>
    );
};

export default ExplorePage;
