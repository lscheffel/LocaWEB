import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import Dashboard from './components/Dashboard';
import Clients from './components/Clients';
import Rentals from './components/Rentals';
import Properties from './components/Properties';
import Reports from './components/Reports';
import Contracts from './components/Contracts';
import './App.css';

function App() {
  return (
    <Router>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            LocaWEB
          </Typography>
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Button color="inherit" component={Link} to="/">Dashboard</Button>
            <Button color="inherit" component={Link} to="/clients">Clientes</Button>
            <Button color="inherit" component={Link} to="/rentals">Aluguéis</Button>
            <Button color="inherit" component={Link} to="/properties">Propriedades</Button>
            <Button color="inherit" component={Link} to="/contracts">Contratos</Button>
            <Button color="inherit" component={Link} to="/reports">Relatórios</Button>
          </Box>
        </Toolbar>
      </AppBar>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/rentals" element={<Rentals />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/contracts" element={<Contracts />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </Router>
  );
}

export default App;
