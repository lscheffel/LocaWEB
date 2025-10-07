import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import axios from 'axios';
import Rentals from './Rentals';

// Mock axios
jest.mock('axios');
const mockedAxios = axios;

describe('Rentals Component', () => {
  beforeEach(() => {
    mockedAxios.get.mockClear();
    mockedAxios.post.mockClear();
    mockedAxios.put.mockClear();
    mockedAxios.delete.mockClear();
  });

  test('renders Rentals component', async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: [] });
    mockedAxios.get.mockResolvedValueOnce({ data: [] });
    mockedAxios.get.mockResolvedValueOnce({ data: [] });

    render(<Rentals />);

    expect(screen.getByText('Aluguéis')).toBeInTheDocument();
    expect(screen.getByText('Novo Aluguel')).toBeInTheDocument();
  });

  test('fetches rentals, clients, and properties on mount', async () => {
    mockedAxios.get.mockResolvedValue({ data: [] });

    render(<Rentals />);

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith('/api/rentals');
      expect(mockedAxios.get).toHaveBeenCalledWith('/api/clients');
      expect(mockedAxios.get).toHaveBeenCalledWith('/api/properties');
    });
  });

  test('opens dialog when Novo Aluguel button is clicked', async () => {
    mockedAxios.get.mockResolvedValue({ data: [] });

    render(<Rentals />);

    const button = screen.getByText('Novo Aluguel');
    fireEvent.click(button);

    expect(screen.getByText('Novo Aluguel')).toBeInTheDocument();
  });

  test('submits form to create new rental', async () => {
    const mockClients = [{ id: 1, nome: 'Client 1' }];
    const mockProperties = [{ id: 1, endereco: 'Property 1' }];
    mockedAxios.get.mockResolvedValueOnce({ data: [] });
    mockedAxios.get.mockResolvedValueOnce({ data: mockClients });
    mockedAxios.get.mockResolvedValueOnce({ data: mockProperties });
    mockedAxios.post.mockResolvedValue({ data: { id: 1 } });

    render(<Rentals />);

    const button = screen.getByText('Novo Aluguel');
    fireEvent.click(button);

    // Select property and client
    const propertySelect = screen.getByLabelText('Propriedade');
    const clientSelect = screen.getByLabelText('Cliente');
    const tipoSelect = screen.getByLabelText('Tipo');
    const submitButton = screen.getByText('Criar');

    fireEvent.change(propertySelect, { target: { value: '1' } });
    fireEvent.change(clientSelect, { target: { value: '1' } });
    fireEvent.change(tipoSelect, { target: { value: 'anual' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith('/api/rentals', expect.objectContaining({
        propriedade_id: '1',
        cliente_id: '1',
        tipo: 'anual'
      }));
    });
  });

  test('displays tabs when rental is selected', async () => {
    const mockRentals = [{ id: 1, propriedade_id: 1, cliente_id: 1, tipo: 'anual', data_inicio: '2023-01-01', data_fim: '2023-12-31', valor_aluguel: 1000, deposito: 1000, status: 'ativo' }];
    const mockClients = [{ id: 1, nome: 'Client 1' }];
    const mockProperties = [{ id: 1, endereco: 'Property 1' }];
    mockedAxios.get.mockResolvedValueOnce({ data: mockRentals });
    mockedAxios.get.mockResolvedValueOnce({ data: mockClients });
    mockedAxios.get.mockResolvedValueOnce({ data: mockProperties });

    render(<Rentals />);

    await waitFor(() => {
      expect(screen.getByText('Detalhes')).toBeInTheDocument();
      expect(screen.getByText('Agendamentos')).toBeInTheDocument();
      expect(screen.getByText('Pagamentos')).toBeInTheDocument();
    });
  });
});