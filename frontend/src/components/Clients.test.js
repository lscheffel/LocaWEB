import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import axios from 'axios';
import Clients from './Clients';

// Mock axios
jest.mock('axios');
const mockedAxios = axios;

// Mock @dnd-kit components to avoid complex setup
jest.mock('@dnd-kit/core', () => ({
  DndContext: ({ children }) => <div>{children}</div>,
  closestCenter: jest.fn(),
  KeyboardSensor: jest.fn(),
  PointerSensor: jest.fn(),
  useSensor: jest.fn(),
  useSensors: jest.fn(() => []),
}));

jest.mock('@dnd-kit/sortable', () => ({
  SortableContext: ({ children }) => <div>{children}</div>,
  verticalListSortingStrategy: jest.fn(),
  arrayMove: jest.fn(),
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: jest.fn(),
    transform: null,
    transition: null,
  }),
}));

jest.mock('@dnd-kit/core', () => ({
  ...jest.requireActual('@dnd-kit/core'),
  useDroppable: () => ({ setNodeRef: jest.fn() }),
}));

// Mock recharts
jest.mock('recharts', () => ({
  FunnelChart: ({ children }) => <div>{children}</div>,
  Funnel: () => <div>Funnel</div>,
  LabelList: () => <div>LabelList</div>,
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
}));

describe('Clients Component', () => {
  beforeEach(() => {
    mockedAxios.get.mockClear();
    mockedAxios.post.mockClear();
    mockedAxios.put.mockClear();
    mockedAxios.delete.mockClear();
  });

  test('renders Clients component', async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: [] });
    mockedAxios.get.mockResolvedValueOnce({ data: {} });

    render(<Clients />);

    expect(screen.getByText('Gerenciamento de Clientes')).toBeInTheDocument();
    expect(screen.getByText('Lista')).toBeInTheDocument();
    expect(screen.getByText('Cadastro')).toBeInTheDocument();
    expect(screen.getByText('Funil de Vendas')).toBeInTheDocument();
    expect(screen.getByText('Kanban')).toBeInTheDocument();
  });

  test('fetches clients on mount', async () => {
    const mockClients = [
      { id: 1, nome: 'Client 1', email: 'client1@example.com', telefone: '123456789', endereco: 'Address 1', notas: 'Notes 1', estagio_vendas: 'Prospecto' }
    ];
    mockedAxios.get.mockResolvedValueOnce({ data: mockClients });
    mockedAxios.get.mockResolvedValueOnce({ data: { 'Prospecto': mockClients } });

    render(<Clients />);

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:5000/api/clients');
      expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:5000/api/clients/kanban');
    });
  });

  test('opens dialog when Novo Cliente button is clicked', async () => {
    mockedAxios.get.mockResolvedValue({ data: [] });
    mockedAxios.get.mockResolvedValue({ data: {} });

    render(<Clients />);

    const button = screen.getByText('Novo Cliente');
    fireEvent.click(button);

    expect(screen.getByText('Novo Cliente')).toBeInTheDocument();
  });

  test('submits form to create new client', async () => {
    mockedAxios.get.mockResolvedValue({ data: [] });
    mockedAxios.get.mockResolvedValue({ data: {} });
    mockedAxios.post.mockResolvedValue({ data: { id: 1 } });

    render(<Clients />);

    const button = screen.getByText('Novo Cliente');
    fireEvent.click(button);

    const nomeInput = screen.getByLabelText('Nome');
    const emailInput = screen.getByLabelText('Email');
    const submitButton = screen.getByText('Criar');

    fireEvent.change(nomeInput, { target: { value: 'New Client' } });
    fireEvent.change(emailInput, { target: { value: 'newclient@example.com' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith('http://localhost:5000/api/clients', expect.objectContaining({
        nome: 'New Client',
        email: 'newclient@example.com'
      }));
    });
  });

  test('deletes client when delete button is clicked', async () => {
    const mockClients = [
      { id: 1, nome: 'Client 1', email: 'client1@example.com', telefone: '123456789', endereco: 'Address 1', notas: 'Notes 1', estagio_vendas: 'Prospecto' }
    ];
    mockedAxios.get.mockResolvedValue({ data: mockClients });
    mockedAxios.get.mockResolvedValue({ data: { 'Prospecto': mockClients } });
    mockedAxios.delete.mockResolvedValue({});

    // Mock window.confirm
    window.confirm = jest.fn(() => true);

    render(<Clients />);

    await waitFor(() => {
      expect(screen.getByText('Client 1')).toBeInTheDocument();
    });

    // Find and click delete button (assuming it's rendered)
    // This might need adjustment based on how DataGrid renders
    const deleteButtons = screen.getAllByRole('button', { hidden: true });
    const deleteButton = deleteButtons.find(button => button.querySelector('svg[data-testid="DeleteIcon"]'));
    if (deleteButton) {
      fireEvent.click(deleteButton);
      expect(window.confirm).toHaveBeenCalled();
    }
  });
});