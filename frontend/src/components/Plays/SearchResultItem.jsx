import {Box, Paper, Typography} from "@mui/material";

const SearchResultItem = ({game, isSelected, onSelect}) => {
    return (
        <Paper
            sx={{
                p: 1,
                my: 1,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                backgroundColor: isSelected ? '#e0f7fa' : 'white',
                '&:hover': {boxShadow: 3}
            }}
            onClick={() => onSelect(game.id)}
        >
            <img
                src={game.image}
                alt={game.name}
                style={{
                    width: 60,
                    height: 60,
                    objectFit: 'cover',
                    borderRadius: 8,
                    marginRight: 16,
                }}
            />
            <Box>
                <Typography variant="body1">{game.name}</Typography>
            </Box>
        </Paper>
    );
};

export default SearchResultItem;
