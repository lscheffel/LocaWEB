import os
import json
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required
from werkzeug.utils import secure_filename
from models import db, Propriedade

properties_bp = Blueprint('properties', __name__, url_prefix='/api/properties')

@properties_bp.route('/', methods=['GET'])
@jwt_required()
def get_properties():
    properties = Propriedade.query.all()
    return jsonify([{
        'id': p.id,
        'endereco': p.endereco,
        'tipo': p.tipo,
        'tamanho': p.tamanho,
        'preco': p.preco,
        'descricao': p.descricao,
        'fotos': json.loads(p.fotos) if p.fotos else [],
        'condicoes': json.loads(p.condicoes) if p.condicoes else {},
        'infraestrutura': json.loads(p.infraestrutura) if p.infraestrutura else {},
        'latitude': p.latitude,
        'longitude': p.longitude
    } for p in properties]), 200

@properties_bp.route('/', methods=['POST'])
@jwt_required()
def create_property():
    data = request.get_json()
    new_property = Propriedade(
        endereco=data['endereco'],
        tipo=data.get('tipo'),
        tamanho=data.get('tamanho'),
        preco=data.get('preco'),
        descricao=data.get('descricao'),
        fotos=json.dumps(data.get('fotos', [])),
        condicoes=json.dumps(data.get('condicoes', {})),
        infraestrutura=json.dumps(data.get('infraestrutura', {})),
        latitude=data.get('latitude'),
        longitude=data.get('longitude')
    )
    db.session.add(new_property)
    db.session.commit()
    return jsonify({'message': 'Propriedade criada', 'id': new_property.id}), 201

@properties_bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_property(id):
    prop = Propriedade.query.get_or_404(id)
    return jsonify({
        'id': prop.id,
        'endereco': prop.endereco,
        'tipo': prop.tipo,
        'tamanho': prop.tamanho,
        'preco': prop.preco,
        'descricao': prop.descricao,
        'fotos': json.loads(prop.fotos) if prop.fotos else [],
        'condicoes': json.loads(prop.condicoes) if prop.condicoes else {},
        'infraestrutura': json.loads(prop.infraestrutura) if prop.infraestrutura else {},
        'latitude': prop.latitude,
        'longitude': prop.longitude
    }), 200

@properties_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_property(id):
    prop = Propriedade.query.get_or_404(id)
    data = request.get_json()
    prop.endereco = data.get('endereco', prop.endereco)
    prop.tipo = data.get('tipo', prop.tipo)
    prop.tamanho = data.get('tamanho', prop.tamanho)
    prop.preco = data.get('preco', prop.preco)
    prop.descricao = data.get('descricao', prop.descricao)
    if 'fotos' in data:
        prop.fotos = json.dumps(data['fotos'])
    if 'condicoes' in data:
        prop.condicoes = json.dumps(data['condicoes'])
    if 'infraestrutura' in data:
        prop.infraestrutura = json.dumps(data['infraestrutura'])
    prop.latitude = data.get('latitude', prop.latitude)
    prop.longitude = data.get('longitude', prop.longitude)
    db.session.commit()
    return jsonify({'message': 'Propriedade atualizada'}), 200

@properties_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_property(id):
    prop = Propriedade.query.get_or_404(id)
    # Delete associated photos
    if prop.fotos:
        fotos = json.loads(prop.fotos)
        for foto in fotos:
            try:
                os.remove(os.path.join(current_app.root_path, 'uploads', 'properties', foto))
            except FileNotFoundError:
                pass
    db.session.delete(prop)
    db.session.commit()
    return jsonify({'message': 'Propriedade deletada'}), 200

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in {'png', 'jpg', 'jpeg', 'gif'}

@properties_bp.route('/<int:id>/upload-photos', methods=['POST'])
@jwt_required()
def upload_photos(id):
    prop = Propriedade.query.get_or_404(id)
    if 'photos' not in request.files:
        return jsonify({'error': 'Nenhum arquivo enviado'}), 400
    files = request.files.getlist('photos')
    uploaded_files = []
    upload_folder = os.path.join(current_app.root_path, 'uploads', 'properties')
    os.makedirs(upload_folder, exist_ok=True)
    for file in files:
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            file_path = os.path.join(upload_folder, f"{id}_{filename}")
            file.save(file_path)
            uploaded_files.append(f"{id}_{filename}")
    # Update fotos field
    existing_fotos = json.loads(prop.fotos) if prop.fotos else []
    existing_fotos.extend(uploaded_files)
    prop.fotos = json.dumps(existing_fotos)
    db.session.commit()
    return jsonify({'message': 'Fotos enviadas', 'fotos': existing_fotos}), 200