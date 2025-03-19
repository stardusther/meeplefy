import { Box, TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

const SearchBar = ({ onSearch, placeholder = 'Buscar...', sx }) => {
  return (
    <Box sx={{ mb: 4, ...sx}}>
      <TextField
        fullWidth
        variant="outlined"
        placeholder={placeholder}
        onChange={(e) => onSearch(e.target.value)}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <SearchIcon sx={{ color: 'gray' }} />
            </InputAdornment>
          ),
          style: {
            backgroundColor: 'white', // Fondo blanco
            borderRadius: '8px', // Bordes redondeados
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            '& fieldset': {
              border: 'none', // Eliminar borde negro
            },
            '&:hover': {
              boxShadow: '0 0 5px rgba(0, 0, 0, 0.2)', // Sombra en hover
            },
            '&.Mui-focused': {
              boxShadow: '0 0 5px rgba(0, 123, 255, 0.5)', // Sombra en foco
            },
          },
        }}
      />
    </Box>
  );
};

export default SearchBar;
