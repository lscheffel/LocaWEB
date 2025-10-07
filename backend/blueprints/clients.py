from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Cliente, NotaCliente, Usuario

clients_bp = Blueprint('clients', __name__, url_prefix='/api/clients')

@clients_bp.route('/', methods=['GET'])
@jwt_required()
def get_clients():
    clients = Cliente.query.all()
    return jsonify([{
        'id': c.id,
        'nome': c.nome,
        'email': c.email,
        'telefone': c.telefone,
        'endereco': c.endereco,
        'notas': c.notas,
        'estagio_vendas': c.estagio_vendas
    } for c in clients]), 200

@clients_bp.route('/', methods=['POST'])
@jwt_required()
def create_client():
    data = request.get_json()
    new_client = Cliente(
        nome=data['nome'],
        email=data['email'],
        telefone=data.get('telefone'),
        endereco=data.get('endereco'),
        notas=data.get('notas'),
        estagio_vendas=data.get('estagio_vendas')
    )
    db.session.add(new_client)
    db.session.commit()
    return jsonify({'message': 'Cliente criado', 'id': new_client.id}), 201

@clients_bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_client(id):
    client = Cliente.query.get_or_404(id)
    return jsonify({
        'id': client.id,
        'nome': client.nome,
        'email': client.email,
        'telefone': client.telefone,
        'endereco': client.endereco,
        'notas': client.notas,
        'estagio_vendas': client.estagio_vendas
    }), 200

@clients_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_client(id):
    client = Cliente.query.get_or_404(id)
    data = request.get_json()
    client.nome = data.get('nome', client.nome)
    client.email = data.get('email', client.email)
    client.telefone = data.get('telefone', client.telefone)
    client.endereco = data.get('endereco', client.endereco)
    client.notas = data.get('notas', client.notas)
    client.estagio_vendas = data.get('estagio_vendas', client.estagio_vendas)
    db.session.commit()
    return jsonify({'message': 'Cliente atualizado'}), 200

@clients_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_client(id):
    client = Cliente.query.get_or_404(id)
    db.session.delete(client)
    db.session.commit()
    return jsonify({'message': 'Cliente deletado'}), 200

# Endpoints para notas
@clients_bp.route('/<int:id>/notas', methods=['GET'])
@jwt_required()
def get_client_notes(id):
    client = Cliente.query.get_or_404(id)
    notes = NotaCliente.query.filter_by(cliente_id=id).order_by(NotaCliente.criado_em.desc()).all()
    return jsonify([{
        'id': n.id,
        'nota': n.nota,
        'criado_em': n.criado_em.isoformat(),
        'usuario': n.usuario.nome_usuario
    } for n in notes]), 200

@clients_bp.route('/<int:id>/notas', methods=['POST'])
@jwt_required()
def add_client_note(id):
    client = Cliente.query.get_or_404(id)
    data = request.get_json()
    user_id = get_jwt_identity()
    user = Usuario.query.get(user_id)
    if not user:
        return jsonify({'message': 'Usuário não encontrado'}), 404
    new_note = NotaCliente(
        cliente_id=id,
        usuario_id=user_id,
        nota=data['nota']
    )
    db.session.add(new_note)
    db.session.commit()
    return jsonify({'message': 'Nota adicionada', 'id': new_note.id}), 201

@clients_bp.route('/<int:id>/notas/<int:note_id>', methods=['PUT'])
@jwt_required()
def update_client_note(id, note_id):
    note = NotaCliente.query.filter_by(id=note_id, cliente_id=id).first_or_404()
    data = request.get_json()
    note.nota = data.get('nota', note.nota)
    db.session.commit()
    return jsonify({'message': 'Nota atualizada'}), 200

@clients_bp.route('/<int:id>/notas/<int:note_id>', methods=['DELETE'])
@jwt_required()
def delete_client_note(id, note_id):
    note = NotaCliente.query.filter_by(id=note_id, cliente_id=id).first_or_404()
    db.session.delete(note)
    db.session.commit()
    return jsonify({'message': 'Nota deletada'}), 200

# Endpoints para kanban/funil
@clients_bp.route('/kanban', methods=['GET'])
@jwt_required()
def get_clients_kanban():
    stages = ['Prospecto', 'Contato Inicial', 'Apresentação', 'Negociação', 'Fechamento', 'Pós-Venda']
    kanban = {}
    for stage in stages:
        clients = Cliente.query.filter_by(estagio_vendas=stage).all()
        kanban[stage] = [{
            'id': c.id,
            'nome': c.nome,
            'email': c.email,
            'telefone': c.telefone,
            'endereco': c.endereco,
            'notas': c.notas,
            'estagio_vendas': c.estagio_vendas
        } for c in clients]
    return jsonify(kanban), 200

@clients_bp.route('/<int:id>/stage', methods=['PUT'])
@jwt_required()
def update_client_stage(id):
    client = Cliente.query.get_or_404(id)
    data = request.get_json()
    client.estagio_vendas = data['estagio_vendas']
    db.session.commit()
    return jsonify({'message': 'Estágio atualizado'}), 200