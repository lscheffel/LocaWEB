import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container, Typography, Tabs, Tab, Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Paper, IconButton, Grid, Card, CardMedia, CardContent, Chip, FormControl, InputLabel, Select, MenuItem, Checkbox, FormControlLabel, FormGroup
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Add, Edit, Delete, Photo, Map } from '@mui/icons-material';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';

const API_BASE = 'http://localhost:5000/api';
const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY'; // Substitua pela sua chave

const tiposPropriedade = ['Casa', 'Apartamento', 'Terreno', 'Comercial', 'Outro'];
const condicoesOpcoes = ['Novo', 'Usado', 'Reformado', 'Precisa de Reforma'];
const infraestruturaOpcoes = ['Água', 'Luz', 'Gás', 'Internet', 'Telefone', 'Segurança', 'Garagem', 'Piscina', 'Churrasqueira'];

const Properties = () => {
  const [tabValue, setTabValue] = useState(0);
  const [properties, setProperties] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [formData, setFormData] = useState({
    endereco: '', tipo: '', tamanho: '', preco: '', descricao: '',
    condicoes: [], infraestrutura: [], latitude: '', longitude: '', fotos: []
  });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [mapCenter, setMapCenter] = useState({ lat: -23.5505, lng: -46.6333 }); // São Paulo

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const response = await axios.get(`${API_BASE}/properties`);
      setProperties(response.data);
    } catch (error) {
      console.error('Erro ao buscar propriedades:', error);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleOpenDialog = (property = null) => {
    setEditingProperty(property);
    if (property) {
      setFormData({
        endereco: property.endereco,
        tipo: property.tipo,
        tamanho: property.tamanho,
        preco: property.preco,
        descricao: property.descricao,
        condicoes: property.condicoes,
        infraestrutura: property.infraestrutura,
        latitude: property.latitude,
        longitude: property.longitude,
        fotos: property.fotos
      });
      setMapCenter({ lat: property.latitude || -23.5505, lng: property.longitude || -46.6333 });
    } else {
      setFormData({
        endereco: '', tipo: '', tamanho: '', preco: '', descricao: '',
        condicoes: [], infraestrutura: [], latitude: '', longitude: '', fotos: []
      });
      setMapCenter({ lat: -23.5505, lng: -46.6333 });
    }
    setSelectedFiles([]);
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setEditingProperty(null);
  };

  const handleSubmit = async () => {
    try {
      const dataToSend = { ...formData };
      if (editingProperty) {
        await axios.put(`${API_BASE}/properties/${editingProperty.id}`, dataToSend);
        if (selectedFiles.length > 0) {
          const formDataFiles = new FormData();
          selectedFiles.forEach(file => formDataFiles.append('photos', file));
          await axios.post(`${API_BASE}/properties/${editingProperty.id}/upload-photos`, formDataFiles, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
        }
      } else {
        const response = await axios.post(`${API_BASE}/properties`, dataToSend);
        const newId = response.data.id;
        if (selectedFiles.length > 0) {
          const formDataFiles = new FormData();
          selectedFiles.forEach(file => formDataFiles.append('photos', file));
          await axios.post(`${API_BASE}/properties/${newId}/upload-photos`, formDataFiles, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
        }
      }
      fetchProperties();
      handleCloseDialog();
    } catch (error) {
      console.error('Erro ao salvar propriedade:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar esta propriedade?')) {
      try {
        await axios.delete(`${API_BASE}/properties/${id}`);
        fetchProperties();
      } catch (error) {
        console.error('Erro ao deletar propriedade:', error);
      }
    }
  };

  const handleFileChange = (event) => {
    setSelectedFiles(Array.from(event.target.files));
  };

  const handleMapClick = (event) => {
    const lat = event.latLng.lat();
    const lng = event.latLng.lng();
    setFormData({ ...formData, latitude: lat, longitude: lng });
    setMapCenter({ lat, lng });
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'endereco', headerName: 'Endereço', width: 200 },
    { field: 'tipo', headerName: 'Tipo', width: 120 },
    { field: 'tamanho', headerName: 'Tamanho (m²)', width: 120 },
    { field: 'preco', headerName: 'Preço', width: 120, valueFormatter: (params) => `R$ ${params.value?.toLocaleString()}` },
    { field: 'descricao', headerName: 'Descrição', width: 200 },
    {
      field: 'fotos',
      headerName: 'Fotos',
      width: 100,
      renderCell: (params) => params.value?.length > 0 ? <Photo /> : null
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
        Gerenciamento de Propriedades
      </Typography>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Lista" />
          <Tab label="Galeria" />
          <Tab label="Mapa" />
        </Tabs>
      </Box>
      <Box sx={{ mt: 2 }}>
        {tabValue === 0 && (
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Lista de Propriedades</Typography>
              <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
                Nova Propriedade
              </Button>
            </Box>
            <DataGrid
              rows={properties}
              columns={columns}
              pageSize={10}
              rowsPerPageOptions={[10]}
              autoHeight
            />
          </Paper>
        )}
        {tabValue === 1 && (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Galeria de Propriedades</Typography>
            <Grid container spacing={2}>
              {properties.map(property => (
                <Grid item xs={12} sm={6} md={4} key={property.id}>
                  <Card>
                    {property.fotos?.length > 0 && (
                      <CardMedia
                        component="img"
                        height="140"
                        image={`http://localhost:5000/uploads/properties/${property.fotos[0]}`}
                        alt={property.endereco}
                      />
                    )}
                    <CardContent>
                      <Typography variant="h6">{property.endereco}</Typography>
                      <Typography variant="body2">{property.tipo}</Typography>
                      <Typography variant="body2">R$ {property.preco?.toLocaleString()}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        )}
        {tabValue === 2 && (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Mapa de Propriedades</Typography>
            <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
              <GoogleMap
                mapContainerStyle={{ width: '100%', height: '400px' }}
                center={mapCenter}
                zoom={10}
              >
                {properties.map(property => (
                  property.latitude && property.longitude && (
                    <Marker
                      key={property.id}
                      position={{ lat: property.latitude, lng: property.longitude }}
                      title={property.endereco}
                    />
                  )
                ))}
              </GoogleMap>
            </LoadScript>
          </Paper>
        )}
      </Box>
      <Dialog open={open} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editingProperty ? 'Editar Propriedade' : 'Nova Propriedade'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Endereço"
            fullWidth
            value={formData.endereco}
            onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
          />
          <FormControl fullWidth margin="dense">
            <InputLabel>Tipo</InputLabel>
            <Select
              value={formData.tipo}
              onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
            >
              {tiposPropriedade.map(tipo => (
                <MenuItem key={tipo} value={tipo}>{tipo}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            margin="dense"
            label="Tamanho (m²)"
            type="number"
            fullWidth
            value={formData.tamanho}
            onChange={(e) => setFormData({ ...formData, tamanho: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Preço"
            type="number"
            fullWidth
            value={formData.preco}
            onChange={(e) => setFormData({ ...formData, preco: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Descrição"
            fullWidth
            multiline
            rows={3}
            value={formData.descricao}
            onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
          />
          <Typography variant="h6" sx={{ mt: 2 }}>Condições</Typography>
          <FormGroup row>
            {condicoesOpcoes.map(cond => (
              <FormControlLabel
                key={cond}
                control={
                  <Checkbox
                    checked={formData.condicoes.includes(cond)}
                    onChange={(e) => {
                      const newCondicoes = e.target.checked
                        ? [...formData.condicoes, cond]
                        : formData.condicoes.filter(c => c !== cond);
                      setFormData({ ...formData, condicoes: newCondicoes });
                    }}
                  />
                }
                label={cond}
              />
            ))}
          </FormGroup>
          <Typography variant="h6" sx={{ mt: 2 }}>Infraestrutura</Typography>
          <FormGroup row>
            {infraestruturaOpcoes.map(infra => (
              <FormControlLabel
                key={infra}
                control={
                  <Checkbox
                    checked={formData.infraestrutura.includes(infra)}
                    onChange={(e) => {
                      const newInfra = e.target.checked
                        ? [...formData.infraestrutura, infra]
                        : formData.infraestrutura.filter(i => i !== infra);
                      setFormData({ ...formData, infraestrutura: newInfra });
                    }}
                  />
                }
                label={infra}
              />
            ))}
          </FormGroup>
          <Typography variant="h6" sx={{ mt: 2 }}>Localização</Typography>
          <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
            <GoogleMap
              mapContainerStyle={{ width: '100%', height: '200px' }}
              center={mapCenter}
              zoom={15}
              onClick={handleMapClick}
            >
              {formData.latitude && formData.longitude && (
                <Marker position={{ lat: formData.latitude, lng: formData.longitude }} />
              )}
            </GoogleMap>
          </LoadScript>
          <TextField
            margin="dense"
            label="Latitude"
            type="number"
            fullWidth
            value={formData.latitude}
            onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Longitude"
            type="number"
            fullWidth
            value={formData.longitude}
            onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
          />
          <Typography variant="h6" sx={{ mt: 2 }}>Fotos</Typography>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            style={{ marginTop: 8 }}
          />
          {editingProperty && formData.fotos?.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle1">Fotos Existentes:</Typography>
              <Grid container spacing={1}>
                {formData.fotos.map((foto, index) => (
                  <Grid item key={index}>
                    <img
                      src={`http://localhost:5000/uploads/properties/${foto}`}
                      alt={`Foto ${index + 1}`}
                      style={{ width: 100, height: 100, objectFit: 'cover' }}
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingProperty ? 'Atualizar' : 'Criar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Properties;