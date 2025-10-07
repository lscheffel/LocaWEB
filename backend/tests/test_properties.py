import pytest
import json

def get_auth_token(client):
    data = {
        'nome_usuario': 'testuser',
        'password': 'testpassword'
    }
    response = client.post('/api/auth/login', json=data)
    return json.loads(response.data)['access_token']

def test_get_properties(client, init_database):
    token = get_auth_token(client)
    response = client.get('/api/properties/', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert isinstance(data, list)
    assert len(data) >= 1  # At least the test property

def test_create_property(client, init_database):
    token = get_auth_token(client)
    data = {
        'endereco': 'New Property Address',
        'tipo': 'Apartamento',
        'tamanho': 80.0,
        'preco': 800.0,
        'descricao': 'New description',
        'fotos': [],
        'condicoes': {},
        'infraestrutura': {},
        'latitude': 1.0,
        'longitude': 1.0
    }
    response = client.post('/api/properties/', json=data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 201
    data = json.loads(response.data)
    assert 'id' in data

def test_get_property(client, init_database):
    token = get_auth_token(client)
    response = client.get('/api/properties/1', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['endereco'] == 'Test Property Address'

def test_update_property(client, init_database):
    token = get_auth_token(client)
    data = {'endereco': 'Updated Property Address'}
    response = client.put('/api/properties/1', json=data, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Propriedade atualizada' in response.data

def test_delete_property(client, init_database):
    token = get_auth_token(client)
    response = client.delete('/api/properties/1', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Propriedade deletada' in response.data

def test_upload_photos(client, init_database):
    token = get_auth_token(client)
    # Mock file upload - in real test, would need to create temp file
    # For now, just test the endpoint exists and requires auth
    response = client.post('/api/properties/1/upload-photos', headers={'Authorization': f'Bearer {token}'})
    # Since no files, it should return 400
    assert response.status_code == 400
    assert b'Nenhum arquivo enviado' in response.data