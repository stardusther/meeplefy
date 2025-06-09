import {useState, useEffect} from "react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MobileStepper,
    Step,
    StepLabel,
    Stepper
} from "@mui/material";
import GameInfoStep from "./GameInfoStep";
import PlayerStep from "./PlayerStep.jsx";
import ScoreStep from "./ScoreStep.jsx";

const steps = ["Detalles de la partida", "Jugadores", "Rondas y puntuaciones"];

const GameDialogStepper = ({
                               open,
                               onClose,
                               onSubmit,
                               newGame,
                               setNewGame,
                               isEditing,
                               user,
                               wantsCalendarEvent,
                               setWantsCalendarEvent,
                               searchTerm,
                               setSearchTerm,
                               filteredGames,
                               availablePlayers,
                               handleAddPlayer,
                               handleRemovePlayer,
                               handlePlayerChange,
                               handleCreatePlayer,
                               handleRoundsChange,
                               handleScoreChange
                           }) => {
    const [activeStep, setActiveStep] = useState(0);

    const handleNext = () => {
        if (activeStep === 0 && !newGame.boardgame) {
            // Si no hay juego seleccionado
            alert("Por favor, selecciona un juego antes de continuar.");
            return;
        }
        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => setActiveStep((prev) => prev - 1);

    useEffect(() => {
        if (!open) {
            setActiveStep(0);
            // setNewGame(initialGameState); // <-- si quieres limpiar también el formulario
        }
    }, [open]);

    const renderStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <GameInfoStep
                        newGame={newGame}
                        setNewGame={setNewGame}
                        wantsCalendarEvent={wantsCalendarEvent}
                        setWantsCalendarEvent={setWantsCalendarEvent}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        filteredGames={filteredGames}
                    />
                );
            case 1:
                return (
                    <PlayerStep
                        newGame={newGame}
                        setNewGame={setNewGame}
                        availablePlayers={availablePlayers}
                        handleAddPlayer={handleAddPlayer}
                        handleRemovePlayer={handleRemovePlayer}
                        handlePlayerChange={handlePlayerChange}
                        handleCreatePlayer={handleCreatePlayer}
                        user={user}
                    />
                );
            case 2:
                return (
                    <ScoreStep
                        newGame={newGame}
                        handleRoundsChange={handleRoundsChange}
                        handleScoreChange={handleScoreChange}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>
                {isEditing ? "Editar partida" : "Añadir nueva partida"}
            </DialogTitle>
            <DialogContent>
                <Stepper activeStep={activeStep} alternativeLabel sx={{mb: 3}}>
                    {steps.map((label, index) => {
                        const isAllowed = () => {
                            if (index === 0) return true;
                            if (index === 1 || index === 2) return !!newGame.boardgame;
                            return false;
                        };

                        return (
                            <Step key={index}>
                                <StepLabel
                                    onClick={() => {
                                        if (!isAllowed()) {
                                            alert("Por favor, selecciona un juego antes de continuar.");
                                            return;
                                        }
                                        setActiveStep(index);
                                    }}
                                    sx={{
                                        cursor: isAllowed() ? 'pointer' : 'not-allowed',
                                        '& .MuiStepLabel-label': {
                                            cursor: isAllowed() ? 'pointer' : 'not-allowed',
                                        },
                                        '& .MuiStepIcon-root': {
                                            cursor: isAllowed() ? 'pointer' : 'not-allowed',
                                        },
                                    }}
                                >
                                    {label}
                                </StepLabel>
                            </Step>
                        );
                    })}
                </Stepper>



                {renderStepContent(activeStep)}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancelar</Button>
                {activeStep > 0 && <Button onClick={handleBack}>Atrás</Button>}
                {activeStep < steps.length - 1 ? (
                    <Button variant="contained" onClick={handleNext}>Siguiente</Button>
                ) : (
                    <Button variant="contained" color="primary" onClick={onSubmit}>
                        {isEditing ? "Actualizar Partida" : "Guardar"}
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default GameDialogStepper;
