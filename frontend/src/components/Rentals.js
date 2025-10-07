import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Box,
  Tabs,
  Tab,
  Paper,
  IconButton,
  Chip,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Add, Edit, Delete, Schedule, Payment } from '@mui/icons-material';
import axios from 'axios';

const Rentals = () => {
  const [rentals, setRentals] = useState([]);
  const [clients, setClients] = useState([]);
  const [properties, setProperties] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    propriedade_id: '',
    cliente_id: '',
    tipo: '',
    data_inicio: '',
    data_fim: '',
    valor_aluguel: '',
    deposito: '',
    status: 'ativo',
  });
  const [tabValue, setTabValue] = useState(0);
  const [selectedRental, setSelectedRental] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    fetchRentals();
    fetchClients();
    fetchProperties();
  }, []);

  const fetchRentals = async () => {
    try {
      const response = await axios.get('/api/rentals');
      setRentals(response.data);
    } catch (error) {
      console.error('Erro ao buscar aluguéis:', error);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await axios.get('/api/clients');
      setClients(response.data);
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
    }
  };

  const fetchProperties = async () => {
    try {
      const response = await axios.get('/api/properties');
      setProperties(response.data);
    } catch (error) {
      console.error('Erro ao buscar propriedades:', error);
    }
  };

  const handleOpen = (rental = null) => {
    setEditing(rental);
    if (rental) {
      setFormData({
        propriedade_id: rental.propriedade_id,
        cliente_id: rental.cliente_id,
        tipo: rental.tipo,
        data_inicio: rental.data_inicio,
        data_fim: rental.data_fim,
        valor_aluguel: rental.valor_aluguel,
        deposito: rental.deposito,
        status: rental.status,
      });
    } else {
      setFormData({
        propriedade_id: '',
        cliente_id: '',
        tipo: '',
        data_inicio: '',
        data_fim: '',
        valor_aluguel: '',
        deposito: '',
        status: 'ativo',
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditing(null);
  };

  const handleSubmit = async () => {
    try {
      if (editing) {
        await axios.put(`/api/rentals/${editing.id}`, formData);
      } else {
        await axios.post('/api/rentals', formData);
      }
      fetchRentals();
      handleClose();
    } catch (error) {
      console.error('Erro ao salvar aluguel:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este aluguel?')) {
      try {
        await axios.delete(`/api/rentals/${id}`);
        fetchRentals();
      } catch (error) {
        console.error('Erro ao deletar aluguel:', error);
      }
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleRowClick = (params) => {
    setSelectedRental(params.row);
    if (tabValue === 1) {
      fetchSchedules(params.row.id);
    } else if (tabValue === 2) {
      fetchPayments(params.row.id);
    }
  };

  const fetchSchedules = async (rentalId) => {
    try {
      const response = await axios.get(`/api/rentals/${rentalId}/schedules`);
      setSchedules(response.data);
    } catch (error) {
      console.error('Erro ao buscar agendamentos:', error);
    }
  };

  const fetchPayments = async (rentalId) => {
    try {
      const response = await axios.get(`/api/rentals/${rentalId}/payments`);
      setPayments(response.data);
    } catch (error) {
      console.error('Erro ao buscar pagamentos:', error);
    }
  };

  const generatePayments = async (rentalId) => {
    try {
      await axios.post(`/api/rentals/${rentalId}/generate_payments`);
      if (selectedRental && selectedRental.id === rentalId) {
        fetchPayments(rentalId);
      }
    } catch (error) {
      console.error('Erro ao gerar pagamentos:', error);
    }
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'propriedade_id',
      headerName: 'Propriedade',
      width: 150,
      valueGetter: (params) => {
        const prop = properties.find(p => p.id === params.row.propriedade_id);
        return prop ? prop.endereco : '';
      },
    },
    {
      field: 'cliente_id',
      headerName: 'Cliente',
      width: 150,
      valueGetter: (params) => {
        const client = clients.find(c => c.id === params.row.cliente_id);
        return client ? client.nome : '';
      },
    },
    { field: 'tipo', headerName: 'Tipo', width: 100 },
    { field: 'data_inicio', headerName: 'Data Início', width: 120 },
    { field: 'data_fim', headerName: 'Data Fim', width: 120 },
    { field: 'valor_aluguel', headerName: 'Valor Aluguel', width: 120, type: 'number' },
    { field: 'status', headerName: 'Status', width: 100 },
    {
      field: 'actions',
      headerName: 'Ações',
      width: 200,
      renderCell: (params) => (
        <>
          <IconButton onClick={() => handleOpen(params.row)}>
            <Edit />
          </IconButton>
          <IconButton onClick={() => handleDelete(params.row.id)}>
            <Delete />
          </IconButton>
          <IconButton onClick={() => generatePayments(params.row.id)}>
            <Payment />
          </IconButton>
        </>
      ),
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Aluguéis
      </Typography>
      <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
        Novo Aluguel
      </Button>
      <Box sx={{ height: 400, width: '100%', mt: 2 }}>
        <DataGrid
          rows={rentals}
          columns={columns}
          pageSize={5}
          rowsPerPageOptions={[5]}
          onRowClick={handleRowClick}
        />
      </Box>

      {selectedRental && (
        <Paper sx={{ mt: 2 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Detalhes" />
            <Tab label="Agendamentos" />
            <Tab label="Pagamentos" />
          </Tabs>
          <Box sx={{ p: 2 }}>
            {tabValue === 0 && (
              <Typography>
                Detalhes do aluguel selecionado: {selectedRental.id}
              </Typography>
            )}
            {tabValue === 1 && (
              <Box>
                <Typography variant="h6">Agendamentos</Typography>
                {schedules.map(schedule => (
                  <Chip key={schedule.id} label={`${schedule.check_in} - ${schedule.check_out}`} sx={{ m: 1 }} />
                ))}
              </Box>
            )}
            {tabValue === 2 && (
              <Box>
                <Typography variant="h6">Pagamentos</Typography>
                {payments.map(payment => (
                  <Chip
                    key={payment.id}
                    label={`${payment.data_vencimento}: R$ ${payment.valor} - ${payment.status}`}
                    color={payment.status === 'pago' ? 'success' : 'warning'}
                    sx={{ m: 1 }}
                  />
                ))}
              </Box>
            )}
          </Box>
        </Paper>
      )}

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{editing ? 'Editar Aluguel' : 'Novo Aluguel'}</DialogTitle>
        <DialogContent>
          <TextField
            select
            label="Propriedade"
            value={formData.propriedade_id}
            onChange={(e) => setFormData({ ...formData, propriedade_id: e.target.value })}
            fullWidth
            margin="normal"
          >
            {properties.map(prop => (
              <MenuItem key={prop.id} value={prop.id}>{prop.endereco}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Cliente"
            value={formData.cliente_id}
            onChange={(e) => setFormData({ ...formData, cliente_id: e.target.value })}
            fullWidth
            margin="normal"
          >
            {clients.map(client => (
              <MenuItem key={client.id} value={client.id}>{client.nome}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Tipo"
            value={formData.tipo}
            onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
            fullWidth
            margin="normal"
          >
            <MenuItem value="anual">Anual</MenuItem>
            <MenuItem value="sazonal">Sazonal</MenuItem>
          </TextField>
          <TextField
            label="Data Início"
            type="date"
            value={formData.data_inicio}
            onChange={(e) => setFormData({ ...formData, data_inicio: e.target.value })}
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Data Fim"
            type="date"
            value={formData.data_fim}
            onChange={(e) => setFormData({ ...formData, data_fim: e.target.value })}
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Valor Aluguel"
            type="number"
            value={formData.valor_aluguel}
            onChange={(e) => setFormData({ ...formData, valor_aluguel: e.target.value })}
            fullWidth
            margin="normal"
          />
          <TextField
            label="Depósito"
            type="number"
            value={formData.deposito}
            onChange={(e) => setFormData({ ...formData, deposito: e.target.value })}
            fullWidth
            margin="normal"
          />
          <TextField
            select
            label="Status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            fullWidth
            margin="normal"
          >
            <MenuItem value="ativo">Ativo</MenuItem>
            <MenuItem value="finalizado">Finalizado</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editing ? 'Atualizar' : 'Criar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Rentals;