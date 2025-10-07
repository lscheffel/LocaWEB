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
import { Add, Edit, Delete, Download, CheckCircle } from '@mui/icons-material';
import axios from 'axios';

const Contracts = () => {
  const [contracts, setContracts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [clients, setClients] = useState([]);
  const [properties, setProperties] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    cliente_id: '',
    propriedade_id: '',
    modelo_id: '',
    titulo: '',
    termos: '',
    assinado: false,
  });
  const [tabValue, setTabValue] = useState(0);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateFormData, setTemplateFormData] = useState({
    nome: '',
    conteudo: '',
  });

  useEffect(() => {
    fetchContracts();
    fetchTemplates();
    fetchClients();
    fetchProperties();
  }, []);

  const fetchContracts = async () => {
    try {
      const response = await axios.get('/api/contracts');
      setContracts(response.data);
    } catch (error) {
      console.error('Erro ao buscar contratos:', error);
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await axios.get('/api/contracts/templates');
      setTemplates(response.data);
    } catch (error) {
      console.error('Erro ao buscar modelos:', error);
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

  const handleOpen = (contract = null) => {
    setEditing(contract);
    if (contract) {
      setFormData({
        cliente_id: contract.cliente_id || '',
        propriedade_id: contract.propriedade_id || '',
        modelo_id: contract.modelo_id || '',
        titulo: contract.titulo,
        termos: contract.termos,
        assinado: contract.assinado,
      });
    } else {
      setFormData({
        cliente_id: '',
        propriedade_id: '',
        modelo_id: '',
        titulo: '',
        termos: '',
        assinado: false,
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
        await axios.put(`/api/contracts/${editing.id}`, formData);
      } else {
        await axios.post('/api/contracts', formData);
      }
      fetchContracts();
      handleClose();
    } catch (error) {
      console.error('Erro ao salvar contrato:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este contrato?')) {
      try {
        await axios.delete(`/api/contracts/${id}`);
        fetchContracts();
      } catch (error) {
        console.error('Erro ao deletar contrato:', error);
      }
    }
  };

  const handleSign = async (id) => {
    try {
      await axios.post(`/api/contracts/${id}/sign`);
      fetchContracts();
    } catch (error) {
      console.error('Erro ao assinar contrato:', error);
    }
  };

  const handleDownloadPDF = async (id) => {
    try {
      const response = await axios.get(`/api/contracts/${id}/pdf`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `contrato_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error('Erro ao baixar PDF:', error);
    }
  };

  const handleTemplateOpen = (template = null) => {
    setEditingTemplate(template);
    if (template) {
      setTemplateFormData({
        nome: template.nome,
        conteudo: template.conteudo,
      });
    } else {
      setTemplateFormData({
        nome: '',
        conteudo: '',
      });
    }
    setTemplateOpen(true);
  };

  const handleTemplateClose = () => {
    setTemplateOpen(false);
    setEditingTemplate(null);
  };

  const handleTemplateSubmit = async () => {
    try {
      if (editingTemplate) {
        await axios.put(`/api/contracts/templates/${editingTemplate.id}`, templateFormData);
      } else {
        await axios.post('/api/contracts/templates', templateFormData);
      }
      fetchTemplates();
      handleTemplateClose();
    } catch (error) {
      console.error('Erro ao salvar modelo:', error);
    }
  };

  const handleTemplateDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este modelo?')) {
      try {
        await axios.delete(`/api/contracts/templates/${id}`);
        fetchTemplates();
      } catch (error) {
        console.error('Erro ao deletar modelo:', error);
      }
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const contractColumns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'cliente_id',
      headerName: 'Cliente',
      width: 150,
      valueGetter: (params) => {
        const client = clients.find(c => c.id === params.row.cliente_id);
        return client ? client.nome : 'N/A';
      },
    },
    {
      field: 'propriedade_id',
      headerName: 'Propriedade',
      width: 150,
      valueGetter: (params) => {
        const prop = properties.find(p => p.id === params.row.propriedade_id);
        return prop ? prop.endereco : 'N/A';
      },
    },
    { field: 'titulo', headerName: 'Título', width: 200 },
    {
      field: 'assinado',
      headerName: 'Status',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.row.assinado ? 'Assinado' : 'Pendente'}
          color={params.row.assinado ? 'success' : 'warning'}
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Ações',
      width: 250,
      renderCell: (params) => (
        <>
          <IconButton onClick={() => handleOpen(params.row)}>
            <Edit />
          </IconButton>
          <IconButton onClick={() => handleDelete(params.row.id)}>
            <Delete />
          </IconButton>
          {!params.row.assinado && (
            <IconButton onClick={() => handleSign(params.row.id)}>
              <CheckCircle />
            </IconButton>
          )}
          <IconButton onClick={() => handleDownloadPDF(params.row.id)}>
            <Download />
          </IconButton>
        </>
      ),
    },
  ];

  const templateColumns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'nome', headerName: 'Nome', width: 200 },
    { field: 'conteudo', headerName: 'Conteúdo', width: 300 },
    {
      field: 'actions',
      headerName: 'Ações',
      width: 150,
      renderCell: (params) => (
        <>
          <IconButton onClick={() => handleTemplateOpen(params.row)}>
            <Edit />
          </IconButton>
          <IconButton onClick={() => handleTemplateDelete(params.row.id)}>
            <Delete />
          </IconButton>
        </>
      ),
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Contratos
      </Typography>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Contratos" />
          <Tab label="Modelos" />
        </Tabs>
      </Box>
      {tabValue === 0 && (
        <>
          <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
            Novo Contrato
          </Button>
          <Box sx={{ height: 400, width: '100%', mt: 2 }}>
            <DataGrid
              rows={contracts}
              columns={contractColumns}
              pageSize={5}
              rowsPerPageOptions={[5]}
            />
          </Box>
        </>
      )}
      {tabValue === 1 && (
        <>
          <Button variant="contained" startIcon={<Add />} onClick={() => handleTemplateOpen()}>
            Novo Modelo
          </Button>
          <Box sx={{ height: 400, width: '100%', mt: 2 }}>
            <DataGrid
              rows={templates}
              columns={templateColumns}
              pageSize={5}
              rowsPerPageOptions={[5]}
            />
          </Box>
        </>
      )}

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>{editing ? 'Editar Contrato' : 'Novo Contrato'}</DialogTitle>
        <DialogContent>
          <TextField
            select
            label="Cliente (Opcional)"
            value={formData.cliente_id}
            onChange={(e) => setFormData({ ...formData, cliente_id: e.target.value })}
            fullWidth
            margin="normal"
          >
            <MenuItem value="">Nenhum</MenuItem>
            {clients.map(client => (
              <MenuItem key={client.id} value={client.id}>{client.nome}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Propriedade (Opcional)"
            value={formData.propriedade_id}
            onChange={(e) => setFormData({ ...formData, propriedade_id: e.target.value })}
            fullWidth
            margin="normal"
          >
            <MenuItem value="">Nenhuma</MenuItem>
            {properties.map(prop => (
              <MenuItem key={prop.id} value={prop.id}>{prop.endereco}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Modelo (Opcional)"
            value={formData.modelo_id}
            onChange={(e) => setFormData({ ...formData, modelo_id: e.target.value })}
            fullWidth
            margin="normal"
          >
            <MenuItem value="">Nenhum</MenuItem>
            {templates.map(template => (
              <MenuItem key={template.id} value={template.id}>{template.nome}</MenuItem>
            ))}
          </TextField>
          <TextField
            label="Título"
            value={formData.titulo}
            onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            fullWidth
            margin="normal"
          />
          <TextField
            label="Termos"
            value={formData.termos}
            onChange={(e) => setFormData({ ...formData, termos: e.target.value })}
            fullWidth
            margin="normal"
            multiline
            rows={4}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editing ? 'Atualizar' : 'Criar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={templateOpen} onClose={handleTemplateClose} maxWidth="md" fullWidth>
        <DialogTitle>{editingTemplate ? 'Editar Modelo' : 'Novo Modelo'}</DialogTitle>
        <DialogContent>
          <TextField
            label="Nome"
            value={templateFormData.nome}
            onChange={(e) => setTemplateFormData({ ...templateFormData, nome: e.target.value })}
            fullWidth
            margin="normal"
          />
          <TextField
            label="Conteúdo"
            value={templateFormData.conteudo}
            onChange={(e) => setTemplateFormData({ ...templateFormData, conteudo: e.target.value })}
            fullWidth
            margin="normal"
            multiline
            rows={6}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleTemplateClose}>Cancelar</Button>
          <Button onClick={handleTemplateSubmit} variant="contained">
            {editingTemplate ? 'Atualizar' : 'Criar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Contracts;