import pytest
import json

def get_auth_token(client):
    data = {
        'nome_usuario': 'testuser',
        'password': 'testpassword'
    }
    response = client.post('/api/auth/login', json=data)
    return json.loads(response.data)['access_token']

def test_get_clients(client, init_database):
    token = get_auth_token(client)
    response = client.get('/api/clients/', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert isinstance(data, list)
    assert len(data) >= 1  # At least the test client

def test_create_client(client, init_database):
    token = get_auth_token(client)
    data = {
        'nome': 'New Client',
        'email': 'newclient@example.com',
        'telefone': '987654321',
        'endereco': 'New Address',
        'notas': 'New notes',
        'estagio_vendas': 'Contato Inicial'
    }
    response = client.post('/api/clients/', json=data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 201
    data = json.loads(response.data)
    assert 'id' in data

def test_get_client(client, init_database):
    token = get_auth_token(client)
    response = client.get('/api/clients/1', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['nome'] == 'Test Client'

def test_update_client(client, init_database):
    token = get_auth_token(client)
    data = {'nome': 'Updated Client'}
    response = client.put('/api/clients/1', json=data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Cliente atualizado' in response.data

def test_delete_client(client, init_database):
    token = get_auth_token(client)
    response = client.delete('/api/clients/1', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Cliente deletado' in response.data

def test_get_client_notes(client, init_database):
    token = get_auth_token(client)
    response = client.get('/api/clients/1/notas', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert isinstance(data, list)

def test_add_client_note(client, init_database):
    token = get_auth_token(client)
    data = {'nota': 'New note'}
    response = client.post('/api/clients/1/notas', json=data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 201
    data = json.loads(response.data)
    assert 'id' in data

def test_update_client_note(client, init_database):
    # First add a note
    token = get_auth_token(client)
    data = {'nota': 'Test note'}
    response = client.post('/api/clients/1/notas', json=data, headers={'Authorization': f'Bearer {token}'})
    note_id = json.loads(response.data)['id']

    # Update it
    update_data = {'nota': 'Updated note'}
    response = client.put(f'/api/clients/1/notas/{note_id}', json=update_data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Nota atualizada' in response.data

def test_delete_client_note(client, init_database):
    # First add a note
    token = get_auth_token(client)
    data = {'nota': 'Test note'}
    response = client.post('/api/clients/1/notas', json=data, headers={'Authorization': f'Bearer {token}'})
    note_id = json.loads(response.data)['id']

    # Delete it
    response = client.delete(f'/api/clients/1/notas/{note_id}', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Nota deletada' in response.data

def test_get_clients_kanban(client, init_database):
    token = get_auth_token(client)
    response = client.get('/api/clients/kanban', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'Prospecto' in data

def test_update_client_stage(client, init_database):
    token = get_auth_token(client)
    data = {'estagio_vendas': 'Contato Inicial'}
    response = client.put('/api/clients/1/stage', json=data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Est\xc3\xa1gio atualizado' in response.data