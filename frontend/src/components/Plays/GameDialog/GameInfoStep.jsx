import {Box, Grid, Typography,} from "@mui/material";
import {LocalizationProvider} from "@mui/x-date-pickers/LocalizationProvider";
import {AdapterDayjs} from "@mui/x-date-pickers/AdapterDayjs";
import {DatePicker, TimePicker} from "@mui/x-date-pickers";
import {esES} from "@mui/x-date-pickers/locales";
import dayjs from "dayjs";
import SearchBar from "../../../common/SearchBar.jsx";
import SearchResultItem from "../SearchResultItem.jsx";
import GoogleCalendarSwitch from "../../Google Calendar/GoogleCalendarSwitch.jsx";


const GameInfoStep = ({
                          newGame,
                          setNewGame,
                          wantsCalendarEvent,
                          setWantsCalendarEvent,
                          searchTerm,
                          setSearchTerm,
                          filteredGames,
                      }) => {
    return (
        <Box>
            <SearchBar
                placeholder="Buscar juego..."
                onSearch={(value) => setSearchTerm(value)}
            />

            {filteredGames.length > 0 ? (
                <Box>
                    {filteredGames.map((game) => (
                        <SearchResultItem
                            key={game.id}
                            game={game}
                            isSelected={newGame.boardgame === game.id}
                            onSelect={(id) => setNewGame({...newGame, boardgame: id})}
                        />
                    ))}
                </Box>
            ) : searchTerm ? (
                <Typography sx={{mt: 2, color: 'text.secondary'}}>
                    No se encontraron juegos con ese nombre.
                </Typography>
            ) : (
                <Typography color="textSecondary" sx={{mt: 2, textAlign: "center"}}>
                    Escribe para buscar juegos.
                </Typography>
            )}

            <Box sx={{mt: 2}}>
                <GoogleCalendarSwitch
                    value={wantsCalendarEvent}
                    onChange={setWantsCalendarEvent}
                />
            </Box>

            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es"
                                  localeText={esES.components.MuiLocalizationProvider.defaultProps.localeText}>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                        <DatePicker
                            label="Fecha"
                            format="DD/MM/YYYY"
                            value={dayjs.tz(newGame.date, "Europe/Madrid")}
                            onChange={(newDate) => {
                                const current = dayjs(newGame.date);
                                const updated = current
                                    .set('year', newDate.year())
                                    .set('month', newDate.month())
                                    .set('date', newDate.date());
                                setNewGame({...newGame, date: updated.toISOString()});
                            }}
                            slotProps={{textField: {fullWidth: true, margin: 'normal'}}}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <TimePicker
                            label="Hora"
                            ampm={false}
                            format="HH:mm"
                            value={dayjs(newGame.date)}
                            onChange={(newTime) => {
                                const current = dayjs(newGame.date);
                                const updated = current
                                    .set('hour', newTime.hour())
                                    .set('minute', newTime.minute());
                                setNewGame({...newGame, date: updated.toISOString()});
                            }}
                            slotProps={{textField: {fullWidth: true, margin: 'normal'}}}
                        />
                    </Grid>
                </Grid>
            </LocalizationProvider>
        </Box>
    );
};

export default GameInfoStep;
