import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';

const Navbar = () => {
  return (
    <AppBar position="static" sx={{ backgroundColor: 'white', color: 'black', boxShadow: 'none'}}>
      <Toolbar variant='regular'>
        {/* Título a la izquierda */}
        <Typography variant="h4" component="div" sx={{ flexGrow: 1 }} >
          Meeplefy
        </Typography>

        {/* Botones a la derecha */}
        <Box>
          <Button color="inherit" href="/login" size='medium' sx={{ marginRight: 2 }}>
            Login
          </Button>
          <Button color="primary" variant='contained' size='medium' href="/sign-up">
            Sign Up
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
