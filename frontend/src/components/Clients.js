import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container, Typography, Tabs, Tab, Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Paper, IconButton, Chip
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Add, Edit, Delete, Notes } from '@mui/icons-material';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { FunnelChart, Funnel, LabelList, ResponsiveContainer } from 'recharts';

const API_BASE = 'http://localhost:5000/api';

const stages = ['Prospecto', 'Contato Inicial', 'Apresentação', 'Negociação', 'Fechamento', 'Pós-Venda'];

function SortableItem({ id, children }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </div>
  );
}

function DroppableColumn({ id, children }) {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div ref={setNodeRef}>
      {children}
    </div>
  );
}

const Clients = () => {
  const [tabValue, setTabValue] = useState(0);
  const [clients, setClients] = useState([]);
  const [kanbanData, setKanbanData] = useState({});
  const [open, setOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [formData, setFormData] = useState({
    nome: '', email: '', telefone: '', endereco: '', notas: '', estagio_vendas: 'Prospecto'
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  );

  useEffect(() => {
    fetchClients();
    fetchKanban();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await axios.get(`${API_BASE}/clients`);
      setClients(response.data);
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
    }
  };

  const fetchKanban = async () => {
    try {
      const response = await axios.get(`${API_BASE}/clients/kanban`);
      setKanbanData(response.data);
    } catch (error) {
      console.error('Erro ao buscar kanban:', error);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleOpenDialog = (client = null) => {
    setEditingClient(client);
    setFormData(client ? {
      nome: client.nome,
      email: client.email,
      telefone: client.telefone || '',
      endereco: client.endereco || '',
      notas: client.notas || '',
      estagio_vendas: client.estagio_vendas
    } : {
      nome: '', email: '', telefone: '', endereco: '', notas: '', estagio_vendas: 'Prospecto'
    });
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setEditingClient(null);
  };

  const handleSubmit = async () => {
    try {
      if (editingClient) {
        await axios.put(`${API_BASE}/clients/${editingClient.id}`, formData);
      } else {
        await axios.post(`${API_BASE}/clients`, formData);
      }
      fetchClients();
      fetchKanban();
      handleCloseDialog();
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este cliente?')) {
      try {
        await axios.delete(`${API_BASE}/clients/${id}`);
        fetchClients();
        fetchKanban();
      } catch (error) {
        console.error('Erro ao deletar cliente:', error);
      }
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const activeStage = Object.keys(kanbanData).find(stage => kanbanData[stage].some(c => c.id === activeId));
    const overStage = overId.startsWith('stage-') ? overId.replace('stage-', '') : Object.keys(kanbanData).find(stage => kanbanData[stage].some(c => c.id === overId));

    if (activeStage !== overStage) {
      try {
        await axios.put(`${API_BASE}/clients/${activeId}/stage`, { estagio_vendas: overStage });
        fetchKanban();
      } catch (error) {
        console.error('Erro ao atualizar estágio:', error);
      }
    }
  };

  const funnelData = stages.map(stage => ({
    name: stage,
    value: kanbanData[stage]?.length || 0
  }));

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'nome', headerName: 'Nome', width: 150 },
    { field: 'email', headerName: 'Email', width: 200 },
    { field: 'telefone', headerName: 'Telefone', width: 130 },
    { field: 'endereco', headerName: 'Endereço', width: 200 },
    { field: 'notas', headerName: 'Notas', width: 200 },
    {
      field: 'estagio_vendas',
      headerName: 'Estágio',
      width: 150,
      renderCell: (params) => <Chip label={params.value} color="primary" />
    },
    {
      field: 'actions',
      headerName: 'Ações',
      width: 150,
      renderCell: (params) => (
        <>
          <IconButton onClick={() => handleOpenDialog(params.row)}><Edit /></IconButton>
          <IconButton onClick={() => handleDelete(params.row.id)}><Delete /></IconButton>
        </>
      )
    }
  ];

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Gerenciamento de Clientes
      </Typography>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Lista" />
          <Tab label="Cadastro" />
          <Tab label="Funil de Vendas" />
          <Tab label="Kanban" />
        </Tabs>
      </Box>
      <Box sx={{ mt: 2 }}>
        {tabValue === 0 && (
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Lista de Clientes</Typography>
              <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
                Novo Cliente
              </Button>
            </Box>
            <DataGrid
              rows={clients}
              columns={columns}
              pageSize={10}
              rowsPerPageOptions={[10]}
              autoHeight
            />
          </Paper>
        )}
        {tabValue === 1 && (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Cadastro de Cliente</Typography>
            <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
              Novo Cliente
            </Button>
          </Paper>
        )}
        {tabValue === 2 && (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Funil de Vendas</Typography>
            <ResponsiveContainer width="100%" height={400}>
              <FunnelChart>
                <Funnel dataKey="value" data={funnelData} isAnimationActive>
                  <LabelList position="center" fill="#fff" stroke="none" />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </Paper>
        )}
        {tabValue === 3 && (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Quadro Kanban</Typography>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto' }}>
                {stages.map(stage => (
                  <Box key={stage} sx={{ minWidth: 300 }}>
                    <Typography variant="h6" sx={{ mb: 1 }}>{stage}</Typography>
                    <DroppableColumn id={stage}>
                      <SortableContext items={kanbanData[stage]?.map(c => c.id) || []} strategy={verticalListSortingStrategy}>
                        <Box
                          sx={{
                            minHeight: 400,
                            bgcolor: 'grey.100',
                            p: 1,
                            borderRadius: 1,
                            border: '2px dashed grey'
                          }}
                        >
                          {kanbanData[stage]?.map(client => (
                            <SortableItem key={client.id} id={client.id}>
                              <Paper sx={{ p: 1, mb: 1, cursor: 'grab' }}>
                                <Typography variant="subtitle2">{client.nome}</Typography>
                                <Typography variant="body2">{client.email}</Typography>
                              </Paper>
                            </SortableItem>
                          ))}
                        </Box>
                      </SortableContext>
                    </DroppableColumn>
                  </Box>
                ))}
              </Box>
            </DndContext>
          </Paper>
        )}
      </Box>
      <Dialog open={open} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editingClient ? 'Editar Cliente' : 'Novo Cliente'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Nome"
            fullWidth
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Email"
            fullWidth
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Telefone"
            fullWidth
            value={formData.telefone}
            onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Endereço"
            fullWidth
            value={formData.endereco}
            onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Notas"
            fullWidth
            multiline
            rows={4}
            value={formData.notas}
            onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Estágio de Vendas"
            select
            fullWidth
            value={formData.estagio_vendas}
            onChange={(e) => setFormData({ ...formData, estagio_vendas: e.target.value })}
            SelectProps={{ native: true }}
          >
            {stages.map(stage => (
              <option key={stage} value={stage}>{stage}</option>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingClient ? 'Atualizar' : 'Criar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Clients;