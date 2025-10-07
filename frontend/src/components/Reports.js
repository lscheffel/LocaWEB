import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container, Typography, Grid, Card, CardContent, Paper
} from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const API_BASE = 'http://localhost:5000/api';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const Reports = () => {
  const [revenue, setRevenue] = useState(0);
  const [occupancy, setOccupancy] = useState({ rate: 0, occupied: 0, total: 0 });
  const [clientsDist, setClientsDist] = useState([]);
  const [propertiesStats, setPropertiesStats] = useState({ total: 0, average_price: 0, type_distribution: [] });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [revRes, occRes, cliRes, propRes] = await Promise.all([
        axios.get(`${API_BASE}/reports/revenue`),
        axios.get(`${API_BASE}/reports/occupancy`),
        axios.get(`${API_BASE}/reports/clients-distribution`),
        axios.get(`${API_BASE}/reports/properties-stats`)
      ]);
      setRevenue(revRes.data.total_revenue);
      setOccupancy(occRes.data);
      setClientsDist(cliRes.data);
      setPropertiesStats(propRes.data);
    } catch (error) {
      console.error('Erro ao buscar dados dos relatórios:', error);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Relatórios e Analytics
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Receita Total</Typography>
              <Typography variant="h4" color="primary">
                R$ {revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Taxa de Ocupação</Typography>
              <Typography variant="h4" color="secondary">
                {occupancy.rate.toFixed(1)}%
              </Typography>
              <Typography variant="body2">
                {occupancy.occupied} de {occupancy.total} propriedades ocupadas
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Distribuição de Clientes por Estágio
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={clientsDist}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {clientsDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Estatísticas de Propriedades
            </Typography>
            <Typography variant="body1">
              Total de Propriedades: {propertiesStats.total}
            </Typography>
            <Typography variant="body1">
              Preço Médio: R$ {propertiesStats.average_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </Typography>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={propertiesStats.type_distribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Reports;