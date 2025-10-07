import pytest
import json
from datetime import date

def get_auth_token(client):
    data = {
        'nome_usuario': 'testuser',
        'password': 'testpassword'
    }
    response = client.post('/api/auth/login', json=data)
    return json.loads(response.data)['access_token']

def test_get_rentals(client, init_database):
    token = get_auth_token(client)
    response = client.get('/api/rentals/', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert isinstance(data, list)

def test_create_rental(client, init_database):
    token = get_auth_token(client)
    data = {
        'propriedade_id': 1,
        'cliente_id': 1,
        'tipo': 'anual',
        'data_inicio': '2023-01-01',
        'data_fim': '2023-12-31',
        'valor_aluguel': 1000.0,
        'deposito': 1000.0,
        'status': 'ativo'
    }
    response = client.post('/api/rentals/', json=data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 201
    data = json.loads(response.data)
    assert 'id' in data

def test_get_rental(client, init_database):
    # First create a rental
    token = get_auth_token(client)
    data = {
        'propriedade_id': 1,
        'cliente_id': 1,
        'tipo': 'anual',
        'data_inicio': '2023-01-01',
        'data_fim': '2023-12-31',
        'valor_aluguel': 1000.0,
        'deposito': 1000.0,
        'status': 'ativo'
    }
    create_response = client.post('/api/rentals/', json=data, headers={'Authorization': f'Bearer {token}'})
    rental_id = json.loads(create_response.data)['id']

    response = client.get(f'/api/rentals/{rental_id}', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['propriedade_id'] == 1

def test_update_rental(client, init_database):
    # First create a rental
    token = get_auth_token(client)
    data = {
        'propriedade_id': 1,
        'cliente_id': 1,
        'tipo': 'anual',
        'data_inicio': '2023-01-01',
        'data_fim': '2023-12-31',
        'valor_aluguel': 1000.0,
        'deposito': 1000.0,
        'status': 'ativo'
    }
    create_response = client.post('/api/rentals/', json=data, headers={'Authorization': f'Bearer {token}'})
    rental_id = json.loads(create_response.data)['id']

    update_data = {'status': 'finalizado'}
    response = client.put(f'/api/rentals/{rental_id}', json=update_data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Aluguel atualizado' in response.data

def test_delete_rental(client, init_database):
    # First create a rental
    token = get_auth_token(client)
    data = {
        'propriedade_id': 1,
        'cliente_id': 1,
        'tipo': 'anual',
        'data_inicio': '2023-01-01',
        'data_fim': '2023-12-31',
        'valor_aluguel': 1000.0,
        'deposito': 1000.0,
        'status': 'ativo'
    }
    create_response = client.post('/api/rentals/', json=data, headers={'Authorization': f'Bearer {token}'})
    rental_id = json.loads(create_response.data)['id']

    response = client.delete(f'/api/rentals/{rental_id}', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Aluguel deletado' in response.data

def test_get_contracts(client, init_database):
    # First create a rental
    token = get_auth_token(client)
    data = {
        'propriedade_id': 1,
        'cliente_id': 1,
        'tipo': 'anual',
        'data_inicio': '2023-01-01',
        'data_fim': '2023-12-31',
        'valor_aluguel': 1000.0,
        'deposito': 1000.0,
        'status': 'ativo'
    }
    create_response = client.post('/api/rentals/', json=data, headers={'Authorization': f'Bearer {token}'})
    rental_id = json.loads(create_response.data)['id']

    response = client.get(f'/api/rentals/{rental_id}/contracts', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert isinstance(data, list)

def test_create_contract(client, init_database):
    # First create a rental
    token = get_auth_token(client)
    data = {
        'propriedade_id': 1,
        'cliente_id': 1,
        'tipo': 'anual',
        'data_inicio': '2023-01-01',
        'data_fim': '2023-12-31',
        'valor_aluguel': 1000.0,
        'deposito': 1000.0,
        'status': 'ativo'
    }
    create_response = client.post('/api/rentals/', json=data, headers={'Authorization': f'Bearer {token}'})
    rental_id = json.loads(create_response.data)['id']

    contract_data = {
        'modelo': 'Test contract',
        'data_assinatura': '2023-01-01',
        'termos': 'Test terms'
    }
    response = client.post(f'/api/rentals/{rental_id}/contracts', json=contract_data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 201
    data = json.loads(response.data)
    assert 'id' in data

def test_get_payments(client, init_database):
    # First create a rental
    token = get_auth_token(client)
    data = {
        'propriedade_id': 1,
        'cliente_id': 1,
        'tipo': 'anual',
        'data_inicio': '2023-01-01',
        'data_fim': '2023-12-31',
        'valor_aluguel': 1000.0,
        'deposito': 1000.0,
        'status': 'ativo'
    }
    create_response = client.post('/api/rentals/', json=data, headers={'Authorization': f'Bearer {token}'})
    rental_id = json.loads(create_response.data)['id']

    response = client.get(f'/api/rentals/{rental_id}/payments', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert isinstance(data, list)

def test_create_payment(client, init_database):
    # First create a rental
    token = get_auth_token(client)
    data = {
        'propriedade_id': 1,
        'cliente_id': 1,
        'tipo': 'anual',
        'data_inicio': '2023-01-01',
        'data_fim': '2023-12-31',
        'valor_aluguel': 1000.0,
        'deposito': 1000.0,
        'status': 'ativo'
    }
    create_response = client.post('/api/rentals/', json=data, headers={'Authorization': f'Bearer {token}'})
    rental_id = json.loads(create_response.data)['id']

    payment_data = {
        'valor': 1000.0,
        'data_vencimento': '2023-02-01',
        'status': 'pendente'
    }
    response = client.post(f'/api/rentals/{rental_id}/payments', json=payment_data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 201
    data = json.loads(response.data)
    assert 'id' in data

def test_generate_payments(client, init_database):
    # First create a rental
    token = get_auth_token(client)
    data = {
        'propriedade_id': 1,
        'cliente_id': 1,
        'tipo': 'anual',
        'data_inicio': '2023-01-01',
        'data_fim': '2023-12-31',
        'valor_aluguel': 1000.0,
        'deposito': 1000.0,
        'status': 'ativo'
    }
    create_response = client.post('/api/rentals/', json=data, headers={'Authorization': f'Bearer {token}'})
    rental_id = json.loads(create_response.data)['id']

    response = client.post(f'/api/rentals/{rental_id}/generate_payments', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 201
    assert b'pagamentos gerados' in response.data