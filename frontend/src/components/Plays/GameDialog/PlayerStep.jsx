import {useState, useEffect} from "react";
import {
    Avatar,
    Box,
    Button,
    IconButton,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonIcon from "@mui/icons-material/Person";
import api from "../../../axiosConfig";
import {useSnackbar} from "notistack";

const PlayerStep = ({
                        newGame,
                        setNewGame,
                        handleRemovePlayer,
                        handleCreatePlayer,
                        user
                    }) => {
    const {enqueueSnackbar} = useSnackbar();
    const [userSearchTerm, setUserSearchTerm] = useState("");
    const [userSearchResults, setUserSearchResults] = useState([]);
    const [invitedPlayers, setInvitedPlayers] = useState([]);
    const [newPlayerName, setNewPlayerName] = useState("");

    useEffect(() => {
        fetchInvitedPlayers();
    }, []);

    const fetchInvitedPlayers = async () => {
        try {
            const res = await api.get("/player/", {
                params: {
                    created_by: user.id,
                    account_user__isnull: true
                }
            });
            setInvitedPlayers(res.data.results || res.data);
        } catch (error) {
            console.error("Error fetching invited players", error);
            enqueueSnackbar("Error cargando jugadores invitados", {variant: "error"});
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (userSearchTerm.trim()) {
                searchUsers(userSearchTerm);
            } else {
                setUserSearchResults([]);
            }
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [userSearchTerm]);

    const searchUsers = async (term) => {
        try {
            const res = await api.get("/user/", {params: {search: term}});
            setUserSearchResults(res.data.results || res.data);
        } catch (error) {
            console.error("Error buscando usuarios", error);
            enqueueSnackbar("Error buscando usuarios", {variant: "error"});
        }
    };

    const addPlayer = (playerId, name, profile_picture = null, account_user_data = null) => {
        if (!playerId) {
            enqueueSnackbar("ID del jugador no válido", {variant: "error"});
            return;
        }

        const isAlreadyAdded = newGame.players.some((player) => player.id === playerId);

        if (isAlreadyAdded) {
            enqueueSnackbar("Este jugador ya ha sido añadido", {variant: "warning"});
            return;
        }

        setNewGame((prev) => ({
            ...prev,
            players: [...prev.players, {
                id: playerId,
                name,
                profile_picture,
                account_user_data,
                scores: Array(prev.rounds).fill("")
            }]
        }));
    };



    const handleCreateInvited = async () => {
        const created = await handleCreatePlayer(newPlayerName, false);
        if (created) {
            addPlayer(created.id, created.name);
            fetchInvitedPlayers();
            setNewPlayerName("");
        }
    };

    return (
        <Box>
            <Typography variant="h6" sx={{mt: 2}}>Añadir usuarios registrados</Typography>
            <TextField
                fullWidth
                label="Buscar por email"
                value={userSearchTerm}
                onChange={(e) => setUserSearchTerm(e.target.value)}
                margin="normal"
            />

            {userSearchResults.length > 0 && (
                <List>
                    {userSearchResults.map((u) => (
                        <ListItem
                            key={u.id}
                            button
                            onClick={() =>
                                addPlayer(
                                    u.player_account,
                                    u.username,
                                    u.picture,
                                    {player_account: u.player_account}
                                )
                            }
                        >
                            <ListItemAvatar>
                                <Avatar src={u.picture} alt={u.username}/>
                            </ListItemAvatar>
                            <ListItemText primary={u.full_name || u.username} secondary={u.email}/>
                        </ListItem>
                    ))}
                </List>
            )}

            <Typography variant="h6" sx={{mt: 4}}>Selecciona un jugador invitado</Typography>
            <TextField
                select
                fullWidth
                label="Jugador invitado"
                value=""
                onChange={(e) => {
                    const invited = invitedPlayers.find(p => p.id === e.target.value);
                    if (invited) addPlayer(invited.id, invited.name);
                }}
            >
                {invitedPlayers.map((p) => (
                    <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                ))}
            </TextField>

            <Typography variant="h6" sx={{mt: 4}}>Crear nuevo invitado</Typography>
            <Stack direction="row" spacing={2} alignItems="center">
                <TextField
                    label="Nombre del jugador"
                    fullWidth
                    value={newPlayerName}
                    onChange={(e) => setNewPlayerName(e.target.value)}
                />
                <Button variant="contained" onClick={handleCreateInvited}>Crear</Button>
            </Stack>

            {newGame.players.length > 0 && (
                <>
                    <Typography variant="h6" sx={{mt: 4}}>Jugadores añadidos</Typography>
                    <List component={Paper} sx={{mt: 2}}>
                        {newGame.players.map((player, index) => (
                            <ListItem key={index} secondaryAction={
                                <IconButton edge="end" color="error"
                                            onClick={() => handleRemovePlayer(index)}>
                                    <DeleteIcon/>
                                </IconButton>
                            }>
                                <ListItemAvatar>
                                    {player.profile_picture ? (
                                        <Avatar src={player.profile_picture} alt={player.name}/>
                                    ) : (
                                        <Avatar>
                                            <PersonIcon/>
                                        </Avatar>
                                    )}
                                </ListItemAvatar>
                                {console.log(player.name)}
                                <ListItemText primary={player.name || `Jugador ${index + 1}`}/>
                            </ListItem>
                        ))}
                    </List>
                </>
            )}
        </Box>
    );
};

export default PlayerStep;
