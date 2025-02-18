import {useState} from "react";
import {
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
    Avatar
} from "@mui/material";
import SearchBar from "./SearchBar.jsx";
import api from "../axiosConfig.js";
import {useSnackbar} from "notistack";

const AddGameDialog = ({open, onClose, libraryId, onGameAdded, showThumbnails, user_id}) => {
    const [searchResults, setSearchResults] = useState([]);
    const [selectedGames, setSelectedGames] = useState([]);
    const {enqueueSnackbar} = useSnackbar();

    const handleSearchGames = async (text) => {
        try {
            const response = await api.get("/boardgame/", {params: {search: text}});
            setSearchResults(response.data.results);
        } catch (err) {
            enqueueSnackbar("Error searching games", {variant: "error"});
        }
    };

    const handleAddGamesToLibrary = async () => {
    try {
        const createdUserBoardgames = await Promise.all(
            selectedGames.map(async (gameId) => {
                const response = await api.post("/user_boardgame/", {
                    user: user_id,
                    boardgame: gameId,
                    status: "owned",
                });
                return response.data.id; // Devuelve el ID del UserBoardgame creado
            })
        );

        // Ahora asocia esos UserBoardgames a la biblioteca
        await api.patch(`/library/${libraryId}/add_boardgames`, {
            boardgames: createdUserBoardgames,
        });

        enqueueSnackbar("Games added successfully", { variant: "success" });
        onClose();
        setSelectedGames([]);
        onGameAdded();
    } catch (err) {
        enqueueSnackbar("Failed to add games", { variant: "error" });
        console.error(err);
    }
};


    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Buscar y añadir juegos</DialogTitle>
            <DialogContent>
                <SearchBar placeholder="Buscar juegos..." onSearch={handleSearchGames}/>
                {searchResults.map((game) => (
                    <Box key={game.id} display="flex" alignItems="center">
                        <Checkbox
                            checked={selectedGames.includes(game.id)}
                            onChange={(e) => {
                                const newSelection = e.target.checked
                                    ? [...selectedGames, game.id]
                                    : selectedGames.filter(id => id !== game.id);
                                setSelectedGames(newSelection);
                            }}
                        />
                        {showThumbnails && <Avatar src={game.thumbnail} alt={game.name} variant="square" sx={{ width: 56, height: 56 }} />}
                        <Typography sx={{paddingLeft: 1}}>{game.name}</Typography>
                    </Box>
                ))}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancelar</Button>
                <Button onClick={handleAddGamesToLibrary} color="primary"
                        variant="contained">Añadir</Button>
            </DialogActions>
        </Dialog>
    );
};

export default AddGameDialog;
