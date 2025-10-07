from flask import Blueprint, request, jsonify, send_file, current_app, render_template
from flask_jwt_extended import jwt_required
from flask_mail import Message
from models import db, Contrato, ModeloContrato, Cliente, Propriedade, Aluguel
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from io import BytesIO

contracts_bp = Blueprint('contracts', __name__, url_prefix='/api/contracts')

# CRUD para Modelos de Contrato
@contracts_bp.route('/templates', methods=['GET'])
@jwt_required()
def get_templates():
    templates = ModeloContrato.query.all()
    return jsonify([{
        'id': t.id,
        'nome': t.nome,
        'conteudo': t.conteudo,
        'criado_em': t.criado_em.isoformat()
    } for t in templates]), 200

@contracts_bp.route('/templates', methods=['POST'])
@jwt_required()
def create_template():
    data = request.get_json()
    new_template = ModeloContrato(
        nome=data['nome'],
        conteudo=data['conteudo']
    )
    db.session.add(new_template)
    db.session.commit()
    return jsonify({'message': 'Modelo criado', 'id': new_template.id}), 201

@contracts_bp.route('/templates/<int:id>', methods=['PUT'])
@jwt_required()
def update_template(id):
    template = ModeloContrato.query.get_or_404(id)
    data = request.get_json()
    template.nome = data.get('nome', template.nome)
    template.conteudo = data.get('conteudo', template.conteudo)
    db.session.commit()
    return jsonify({'message': 'Modelo atualizado'}), 200

@contracts_bp.route('/templates/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_template(id):
    template = ModeloContrato.query.get_or_404(id)
    db.session.delete(template)
    db.session.commit()
    return jsonify({'message': 'Modelo deletado'}), 200

# CRUD para Contratos
@contracts_bp.route('/', methods=['GET'])
@jwt_required()
def get_contracts():
    contracts = Contrato.query.all()
    return jsonify([{
        'id': c.id,
        'cliente_id': c.cliente_id,
        'propriedade_id': c.propriedade_id,
        'modelo_id': c.modelo_id,
        'titulo': c.titulo,
        'termos': c.termos,
        'assinado': c.assinado,
        'data_assinatura': c.data_assinatura.isoformat() if c.data_assinatura else None,
        'criado_em': c.criado_em.isoformat()
    } for c in contracts]), 200

@contracts_bp.route('/', methods=['POST'])
@jwt_required()
def create_contract():
    data = request.get_json()
    new_contract = Contrato(
        cliente_id=data.get('cliente_id'),
        propriedade_id=data.get('propriedade_id'),
        modelo_id=data.get('modelo_id'),
        titulo=data['titulo'],
        termos=data['termos'],
        assinado=data.get('assinado', False)
    )
    db.session.add(new_contract)
    db.session.commit()
    return jsonify({'message': 'Contrato criado', 'id': new_contract.id}), 201

@contracts_bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_contract(id):
    contract = Contrato.query.get_or_404(id)
    return jsonify({
        'id': contract.id,
        'cliente_id': contract.cliente_id,
        'propriedade_id': contract.propriedade_id,
        'modelo_id': contract.modelo_id,
        'titulo': contract.titulo,
        'termos': contract.termos,
        'assinado': contract.assinado,
        'data_assinatura': contract.data_assinatura.isoformat() if contract.data_assinatura else None,
        'criado_em': contract.criado_em.isoformat()
    }), 200

@contracts_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_contract(id):
    contract = Contrato.query.get_or_404(id)
    data = request.get_json()
    contract.cliente_id = data.get('cliente_id', contract.cliente_id)
    contract.propriedade_id = data.get('propriedade_id', contract.propriedade_id)
    contract.modelo_id = data.get('modelo_id', contract.modelo_id)
    contract.titulo = data.get('titulo', contract.titulo)
    contract.termos = data.get('termos', contract.termos)
    contract.assinado = data.get('assinado', contract.assinado)
    if data.get('assinado') and not contract.data_assinatura:
        contract.data_assinatura = datetime.utcnow().date()
    db.session.commit()
    return jsonify({'message': 'Contrato atualizado'}), 200

@contracts_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_contract(id):
    contract = Contrato.query.get_or_404(id)
    db.session.delete(contract)
    db.session.commit()
    return jsonify({'message': 'Contrato deletado'}), 200

# Assinatura simulada
@contracts_bp.route('/<int:id>/sign', methods=['POST'])
@jwt_required()
def sign_contract(id):
    contract = Contrato.query.get_or_404(id)
    if contract.assinado:
        return jsonify({'error': 'Contrato já assinado'}), 400
    contract.assinado = True
    contract.data_assinatura = datetime.utcnow().date()
    db.session.commit()
    return jsonify({'message': 'Contrato assinado'}), 200

# Geração de PDF
@contracts_bp.route('/<int:id>/pdf', methods=['GET'])
@jwt_required()
def generate_pdf(id):
    contract = Contrato.query.get_or_404(id)
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter

    # Título
    c.setFont("Helvetica-Bold", 16)
    c.drawString(100, height - 100, f"Contrato: {contract.titulo}")

    # Termos
    c.setFont("Helvetica", 12)
    text_object = c.beginText(100, height - 150)
    for line in contract.termos.split('\n'):
        text_object.textLine(line)
    c.drawText(text_object)

    # Assinatura
    if contract.assinado:
        c.drawString(100, 100, f"Assinado em: {contract.data_assinatura}")
    else:
        c.drawString(100, 100, "Não assinado")

    c.save()
    buffer.seek(0)
    return send_file(buffer, as_attachment=True, download_name=f'contrato_{id}.pdf', mimetype='application/pdf')