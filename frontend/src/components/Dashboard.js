import React from 'react';
import { Container, Typography, Grid, Card, CardContent, CardActions, Button, CardMedia } from '@mui/material';
import { Link } from 'react-router-dom';
import PeopleIcon from '@mui/icons-material/People';
import HomeIcon from '@mui/icons-material/Home';
import ReceiptIcon from '@mui/icons-material/Receipt';
import DescriptionIcon from '@mui/icons-material/Description';
import BarChartIcon from '@mui/icons-material/BarChart';

const Dashboard = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Portal Principal - LocaWEB
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <PeopleIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="div">
                Clientes
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Gerencie seus clientes
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" component={Link} to="/clients">Acessar</Button>
            </CardActions>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <ReceiptIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="div">
                Aluguéis
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Controle de aluguéis
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" component={Link} to="/rentals">Acessar</Button>
            </CardActions>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <HomeIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="div">
                Propriedades
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Administre propriedades
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" component={Link} to="/properties">Acessar</Button>
            </CardActions>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <DescriptionIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="div">
                Contratos
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Gerencie contratos
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" component={Link} to="/contracts">Acessar</Button>
            </CardActions>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <BarChartIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="div">
                Relatórios
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Visualize analytics
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" component={Link} to="/reports">Acessar</Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;