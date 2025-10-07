from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
import re
from models import db, Usuario

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    nome_usuario = data.get('nome_usuario')
    email = data.get('email')
    password = data.get('password')
    papel = data.get('papel', 'usuario')

    # Validações
    if not nome_usuario or not email or not password:
        return jsonify({'message': 'Nome de usuário, email e senha são obrigatórios'}), 400

    if len(password) < 6:
        return jsonify({'message': 'A senha deve ter pelo menos 6 caracteres'}), 400

    if not re.match(r'^[^@]+@[^@]+\.[^@]+$', email):
        return jsonify({'message': 'Email inválido'}), 400

    if Usuario.query.filter_by(nome_usuario=nome_usuario).first():
        return jsonify({'message': 'Nome de usuário já existe'}), 400

    if Usuario.query.filter_by(email=email).first():
        return jsonify({'message': 'Email já cadastrado'}), 400

    hashed_password = generate_password_hash(password)
    new_user = Usuario(nome_usuario=nome_usuario, email=email, hash_senha=hashed_password, papel=papel)
    db.session.add(new_user)
    db.session.commit()

    return jsonify({'message': 'Usuário criado com sucesso'}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    nome_usuario = data.get('nome_usuario')
    password = data.get('password')

    if not nome_usuario or not password:
        return jsonify({'message': 'Nome de usuário e senha são obrigatórios'}), 400

    user = Usuario.query.filter_by(nome_usuario=nome_usuario).first()
    if not user or not check_password_hash(user.hash_senha, password):
        return jsonify({'message': 'Credenciais inválidas'}), 401

    access_token = create_access_token(identity=user.id)
    refresh_token = create_refresh_token(identity=user.id)
    return jsonify({'access_token': access_token, 'refresh_token': refresh_token}), 200

@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    # Como JWT é stateless, o logout é feito no cliente descartando o token
    # Aqui, apenas retornamos uma mensagem de confirmação
    return jsonify({'message': 'Logout realizado com sucesso'}), 200

@auth_bp.route('/refresh', methods=['POST'])
@jwt_required()
def refresh():
    current_user_id = get_jwt_identity()
    new_access_token = create_access_token(identity=current_user_id)
    return jsonify({'access_token': new_access_token}), 200

@auth_bp.route('/protected', methods=['GET'])
@jwt_required()
def protected():
    current_user_id = get_jwt_identity()
    user = Usuario.query.get(current_user_id)
    return jsonify({'message': f'Olá, {user.nome_usuario}!'}), 200