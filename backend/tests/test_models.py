import pytest
from models import db, Usuario, Cliente, Propriedade, Aluguel, NotaCliente, Contrato, Pagamento, Agenda
from werkzeug.security import generate_password_hash
from datetime import datetime, date

def test_usuario_model(app):
    with app.app_context():
        hashed_password = generate_password_hash('password123')
        user = Usuario(
            nome_usuario='testuser',
            email='test@example.com',
            hash_senha=hashed_password,
            papel='usuario'
        )
        db.session.add(user)
        db.session.commit()

        assert user.id is not None
        assert user.nome_usuario == 'testuser'
        assert user.email == 'test@example.com'
        assert user.papel == 'usuario'

def test_cliente_model(app):
    with app.app_context():
        client = Cliente(
            nome='Test Client',
            email='client@example.com',
            telefone='123456789',
            endereco='Test Address',
            notas='Test notes',
            estagio_vendas='Prospecto'
        )
        db.session.add(client)
        db.session.commit()

        assert client.id is not None
        assert client.nome == 'Test Client'
        assert client.email == 'client@example.com'
        assert client.estagio_vendas == 'Prospecto'

def test_propriedade_model(app):
    with app.app_context():
        prop = Propriedade(
            endereco='Test Property',
            tipo='Casa',
            tamanho=100.0,
            preco=1000.0,
            descricao='Test desc',
            fotos='[]',
            condicoes='{}',
            infraestrutura='{}',
            latitude=0.0,
            longitude=0.0
        )
        db.session.add(prop)
        db.session.commit()

        assert prop.id is not None
        assert prop.endereco == 'Test Property'
        assert prop.tipo == 'Casa'
        assert prop.tamanho == 100.0

def test_aluguel_model(app, init_database):
    with app.app_context():
        rental = Aluguel(
            propriedade_id=1,
            cliente_id=1,
            tipo='anual',
            data_inicio=date(2023, 1, 1),
            data_fim=date(2023, 12, 31),
            valor_aluguel=1000.0,
            deposito=1000.0,
            status='ativo'
        )
        db.session.add(rental)
        db.session.commit()

        assert rental.id is not None
        assert rental.propriedade_id == 1
        assert rental.cliente_id == 1
        assert rental.tipo == 'anual'
        assert rental.status == 'ativo'

def test_nota_cliente_model(app, init_database):
    with app.app_context():
        note = NotaCliente(
            cliente_id=1,
            usuario_id=1,
            nota='Test note'
        )
        db.session.add(note)
        db.session.commit()

        assert note.id is not None
        assert note.nota == 'Test note'
        assert note.cliente_id == 1
        assert note.usuario_id == 1

def test_contrato_model(app, init_database):
    with app.app_context():
        rental = Aluguel(
            propriedade_id=1,
            cliente_id=1,
            tipo='anual',
            data_inicio=date(2023, 1, 1),
            data_fim=date(2023, 12, 31),
            valor_aluguel=1000.0,
            deposito=1000.0,
            status='ativo'
        )
        db.session.add(rental)
        db.session.commit()

        contract = Contrato(
            aluguel_id=rental.id,
            modelo='Test model',
            data_assinatura=date(2023, 1, 1),
            termos='Test terms'
        )
        db.session.add(contract)
        db.session.commit()

        assert contract.id is not None
        assert contract.aluguel_id == rental.id
        assert contract.modelo == 'Test model'

def test_pagamento_model(app, init_database):
    with app.app_context():
        rental = Aluguel(
            propriedade_id=1,
            cliente_id=1,
            tipo='anual',
            data_inicio=date(2023, 1, 1),
            data_fim=date(2023, 12, 31),
            valor_aluguel=1000.0,
            deposito=1000.0,
            status='ativo'
        )
        db.session.add(rental)
        db.session.commit()

        payment = Pagamento(
            aluguel_id=rental.id,
            valor=1000.0,
            data_vencimento=date(2023, 2, 1),
            status='pendente'
        )
        db.session.add(payment)
        db.session.commit()

        assert payment.id is not None
        assert payment.aluguel_id == rental.id
        assert payment.valor == 1000.0
        assert payment.status == 'pendente'

def test_agenda_model(app, init_database):
    with app.app_context():
        rental = Aluguel(
            propriedade_id=1,
            cliente_id=1,
            tipo='anual',
            data_inicio=date(2023, 1, 1),
            data_fim=date(2023, 12, 31),
            valor_aluguel=1000.0,
            deposito=1000.0,
            status='ativo'
        )
        db.session.add(rental)
        db.session.commit()

        schedule = Agenda(
            aluguel_id=rental.id,
            check_in=datetime(2023, 1, 1, 10, 0),
            check_out=datetime(2023, 1, 2, 10, 0),
            notas='Test schedule'
        )
        db.session.add(schedule)
        db.session.commit()

        assert schedule.id is not None
        assert schedule.aluguel_id == rental.id
        assert schedule.notas == 'Test schedule'