import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import axios from 'axios';
import Properties from './Properties';

// Mock axios
jest.mock('axios');
const mockedAxios = axios;

// Mock @react-google-maps/api
jest.mock('@react-google-maps/api', () => ({
  LoadScript: ({ children }) => <div>{children}</div>,
  GoogleMap: () => <div>GoogleMap</div>,
  Marker: () => <div>Marker</div>,
}));

describe('Properties Component', () => {
  beforeEach(() => {
    mockedAxios.get.mockClear();
    mockedAxios.post.mockClear();
    mockedAxios.put.mockClear();
    mockedAxios.delete.mockClear();
  });

  test('renders Properties component', async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: [] });

    render(<Properties />);

    expect(screen.getByText('Gerenciamento de Propriedades')).toBeInTheDocument();
    expect(screen.getByText('Lista')).toBeInTheDocument();
    expect(screen.getByText('Galeria')).toBeInTheDocument();
    expect(screen.getByText('Mapa')).toBeInTheDocument();
  });

  test('fetches properties on mount', async () => {
    const mockProperties = [
      { id: 1, endereco: 'Property 1', tipo: 'Casa', tamanho: 100, preco: 1000, descricao: 'Desc 1', fotos: [], condicoes: [], infraestrutura: [], latitude: 0, longitude: 0 }
    ];
    mockedAxios.get.mockResolvedValueOnce({ data: mockProperties });

    render(<Properties />);

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:5000/api/properties');
    });
  });

  test('opens dialog when Nova Propriedade button is clicked', async () => {
    mockedAxios.get.mockResolvedValue({ data: [] });

    render(<Properties />);

    const button = screen.getByText('Nova Propriedade');
    fireEvent.click(button);

    expect(screen.getByText('Nova Propriedade')).toBeInTheDocument();
  });

  test('submits form to create new property', async () => {
    mockedAxios.get.mockResolvedValue({ data: [] });
    mockedAxios.post.mockResolvedValue({ data: { id: 1 } });

    render(<Properties />);

    const button = screen.getByText('Nova Propriedade');
    fireEvent.click(button);

    const enderecoInput = screen.getByLabelText('Endereço');
    const submitButton = screen.getByText('Criar');

    fireEvent.change(enderecoInput, { target: { value: 'New Property Address' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith('http://localhost:5000/api/properties', expect.objectContaining({
        endereco: 'New Property Address'
      }));
    });
  });

  test('switches to gallery tab', async () => {
    mockedAxios.get.mockResolvedValue({ data: [] });

    render(<Properties />);

    const galleryTab = screen.getByText('Galeria');
    fireEvent.click(galleryTab);

    expect(screen.getByText('Galeria de Propriedades')).toBeInTheDocument();
  });

  test('switches to map tab', async () => {
    mockedAxios.get.mockResolvedValue({ data: [] });

    render(<Properties />);

    const mapTab = screen.getByText('Mapa');
    fireEvent.click(mapTab);

    expect(screen.getByText('Mapa de Propriedades')).toBeInTheDocument();
  });
});