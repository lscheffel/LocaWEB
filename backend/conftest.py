import pytest
from app import create_app
from models import db, Usuario, Cliente, Propriedade, Aluguel
from werkzeug.security import generate_password_hash
from datetime import datetime

@pytest.fixture
def app():
    app = create_app()
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    app.config['JWT_SECRET_KEY'] = 'test-jwt-secret'
    with app.app_context():
        db.create_all()
        yield app
        db.drop_all()

@pytest.fixture
def client(app):
    return app.test_client()

@pytest.fixture
def init_database(app):
    with app.app_context():
        # Create test user
        hashed_password = generate_password_hash('testpassword')
        test_user = Usuario(
            nome_usuario='testuser',
            email='test@example.com',
            hash_senha=hashed_password,
            papel='usuario'
        )
        db.session.add(test_user)

        # Create test client
        test_client = Cliente(
            nome='Test Client',
            email='client@example.com',
            telefone='123456789',
            endereco='Test Address',
            notas='Test notes',
            estagio_vendas='Prospecto'
        )
        db.session.add(test_client)

        # Create test property
        test_property = Propriedade(
            endereco='Test Property Address',
            tipo='Casa',
            tamanho=100.0,
            preco=1000.0,
            descricao='Test description',
            fotos='[]',
            condicoes='{}',
            infraestrutura='{}',
            latitude=0.0,
            longitude=0.0
        )
        db.session.add(test_property)

        db.session.commit()

        yield

        db.session.remove()