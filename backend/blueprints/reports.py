from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy import func
from models import db, Cliente, Propriedade, Aluguel, Pagamento

reports_bp = Blueprint('reports', __name__, url_prefix='/api/reports')

@reports_bp.route('/revenue', methods=['GET'])
@jwt_required()
def get_total_revenue():
    total_revenue = db.session.query(func.sum(Pagamento.valor)).filter(Pagamento.status == 'pago').scalar() or 0
    return jsonify({'total_revenue': total_revenue}), 200

@reports_bp.route('/occupancy', methods=['GET'])
@jwt_required()
def get_occupancy_rate():
    total_properties = Propriedade.query.count()
    occupied_properties = Aluguel.query.filter(Aluguel.status == 'ativo').count()
    occupancy_rate = (occupied_properties / total_properties * 100) if total_properties > 0 else 0
    return jsonify({'occupancy_rate': occupancy_rate, 'occupied': occupied_properties, 'total': total_properties}), 200

@reports_bp.route('/clients-distribution', methods=['GET'])
@jwt_required()
def get_clients_distribution():
    distribution = db.session.query(Cliente.estagio_vendas, func.count(Cliente.id)).group_by(Cliente.estagio_vendas).all()
    data = [{'stage': stage, 'count': count} for stage, count in distribution]
    return jsonify(data), 200

@reports_bp.route('/properties-stats', methods=['GET'])
@jwt_required()
def get_properties_stats():
    total_properties = Propriedade.query.count()
    avg_price = db.session.query(func.avg(Propriedade.preco)).scalar() or 0
    type_distribution = db.session.query(Propriedade.tipo, func.count(Propriedade.id)).group_by(Propriedade.tipo).all()
    types = [{'type': t, 'count': c} for t, c in type_distribution]
    return jsonify({
        'total_properties': total_properties,
        'average_price': avg_price,
        'type_distribution': types
    }), 200