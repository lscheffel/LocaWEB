import pytest
import json
from flask_jwt_extended import create_access_token

def test_register_success(client):
    data = {
        'nome_usuario': 'newuser',
        'email': 'new@example.com',
        'password': 'password123'
    }
    response = client.post('/api/auth/register', json=data)
    assert response.status_code == 201
    data = json.loads(response.data)
    assert 'message' in data
    assert 'Usuário criado com sucesso' in data['message']

def test_register_missing_fields(client):
    data = {'nome_usuario': 'newuser'}
    response = client.post('/api/auth/register', json=data)
    assert response.status_code == 400
    data = json.loads(response.data)
    assert 'message' in data
    assert 'obrigatórios' in data['message']

def test_register_short_password(client):
    data = {
        'nome_usuario': 'newuser',
        'email': 'new@example.com',
        'password': '123'
    }
    response = client.post('/api/auth/register', json=data)
    assert response.status_code == 400
    assert b'pelo menos 6 caracteres' in response.data

def test_register_invalid_email(client):
    data = {
        'nome_usuario': 'newuser',
        'email': 'invalidemail',
        'password': 'password123'
    }
    response = client.post('/api/auth/register', json=data)
    assert response.status_code == 400
    assert b'Email inv\xc3\xa1lido' in response.data

def test_register_existing_user(client):
    # First register
    data = {
        'nome_usuario': 'existing',
        'email': 'existing@example.com',
        'password': 'password123'
    }
    client.post('/api/auth/register', json=data)

    # Try again
    response = client.post('/api/auth/register', json=data)
    assert response.status_code == 400
    assert b'Nome de usu\xc3\xa1rio j\xc3\xa1 existe' in response.data

def test_login_success(client, init_database):
    data = {
        'nome_usuario': 'testuser',
        'password': 'testpassword'
    }
    response = client.post('/api/auth/login', json=data)
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'access_token' in data
    assert 'refresh_token' in data

def test_login_invalid_credentials(client):
    data = {
        'nome_usuario': 'wronguser',
        'password': 'wrongpass'
    }
    response = client.post('/api/auth/login', json=data)
    assert response.status_code == 401
    assert b'Credenciais inv\xc3\xa1lidas' in response.data

def test_protected_route_without_token(client):
    response = client.get('/api/auth/protected')
    assert response.status_code == 401

def test_protected_route_with_token(client, init_database):
    # Login first
    data = {
        'nome_usuario': 'testuser',
        'password': 'testpassword'
    }
    login_response = client.post('/api/auth/login', json=data)
    token = json.loads(login_response.data)['access_token']

    # Access protected route
    response = client.get('/api/auth/protected', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Ol\xc3\xa1, testuser!' in response.data

def test_logout(client, init_database):
    # Login first
    data = {
        'nome_usuario': 'testuser',
        'password': 'testpassword'
    }
    login_response = client.post('/api/auth/login', json=data)
    token = json.loads(login_response.data)['access_token']

    # Logout
    response = client.post('/api/auth/logout', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 200
    assert b'Logout realizado com sucesso' in response.data

def test_refresh_token(client, init_database):
    # Login first
    data = {
        'nome_usuario': 'testuser',
        'password': 'testpassword'
    }
    login_response = client.post('/api/auth/login', json=data)
    refresh_token = json.loads(login_response.data)['refresh_token']

    # Refresh
    response = client.post('/api/auth/refresh', headers={'Authorization': f'Bearer {refresh_token}'})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'access_token' in data