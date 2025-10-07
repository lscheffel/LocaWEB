from flask import Blueprint, request, jsonify, current_app, render_template
from flask_jwt_extended import jwt_required
from flask_mail import Message
from models import db, Aluguel, Contrato, Pagamento, Agenda, Cliente, Propriedade
from datetime import datetime, timedelta
def send_new_contract_email(cliente, propriedade, rental):
    msg = Message('Novo Contrato de Aluguel Criado',
                  recipients=[cliente.email])
    msg.html = render_template('emails/new_contract.html',
                               cliente_nome=cliente.nome,
                               propriedade_endereco=propriedade.endereco,
                               titulo=f"Contrato de Aluguel - {propriedade.endereco}",
                               data_inicio=rental.data_inicio.strftime('%d/%m/%Y') if rental.data_inicio else 'N/A',
                               data_fim=rental.data_fim.strftime('%d/%m/%Y') if rental.data_fim else 'N/A',
                               valor_aluguel=rental.valor_aluguel)
    current_app.mail.send(msg)

def send_payment_reminder_email(cliente, propriedade, payment):
    from datetime import date
    today = date.today()
    days_to_due = (payment.data_vencimento - today).days
    msg = Message('Lembrete de Pagamento de Aluguel',
                  recipients=[cliente.email])
    msg.html = render_template('emails/payment_reminder.html',
                               cliente_nome=cliente.nome,
                               propriedade_endereco=propriedade.endereco,
                               dias_para_vencimento=days_to_due,
                               valor=payment.valor,
                               data_vencimento=payment.data_vencimento.strftime('%d/%m/%Y'))
    current_app.mail.send(msg)

rentals_bp = Blueprint('rentals', __name__, url_prefix='/api/rentals')

@rentals_bp.route('/', methods=['GET'])
@jwt_required()
def get_rentals():
    rentals = Aluguel.query.all()
    return jsonify([{
        'id': r.id,
        'propriedade_id': r.propriedade_id,
        'cliente_id': r.cliente_id,
        'tipo': r.tipo,
        'data_inicio': r.data_inicio.isoformat() if r.data_inicio else None,
        'data_fim': r.data_fim.isoformat() if r.data_fim else None,
        'valor_aluguel': r.valor_aluguel,
        'deposito': r.deposito,
        'status': r.status
    } for r in rentals]), 200

@rentals_bp.route('/', methods=['POST'])
@jwt_required()
def create_rental():
    data = request.get_json()
    new_rental = Aluguel(
        propriedade_id=data['propriedade_id'],
        cliente_id=data['cliente_id'],
        tipo=data.get('tipo'),
        data_inicio=data.get('data_inicio'),
        data_fim=data.get('data_fim'),
        valor_aluguel=data.get('valor_aluguel'),
        deposito=data.get('deposito'),
        status=data.get('status')
    )
    db.session.add(new_rental)
    db.session.commit()
    # Send new contract notification email
    cliente = Cliente.query.get(new_rental.cliente_id)
    propriedade = Propriedade.query.get(new_rental.propriedade_id)
    send_new_contract_email(cliente, propriedade, new_rental)
    return jsonify({'message': 'Aluguel criado', 'id': new_rental.id}), 201

@rentals_bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_rental(id):
    rental = Aluguel.query.get_or_404(id)
    return jsonify({
        'id': rental.id,
        'propriedade_id': rental.propriedade_id,
        'cliente_id': rental.cliente_id,
        'tipo': rental.tipo,
        'data_inicio': rental.data_inicio.isoformat() if rental.data_inicio else None,
        'data_fim': rental.data_fim.isoformat() if rental.data_fim else None,
        'valor_aluguel': rental.valor_aluguel,
        'deposito': rental.deposito,
        'status': rental.status
    }), 200

@rentals_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_rental(id):
    rental = Aluguel.query.get_or_404(id)
    data = request.get_json()
    rental.propriedade_id = data.get('propriedade_id', rental.propriedade_id)
    rental.cliente_id = data.get('cliente_id', rental.cliente_id)
    rental.tipo = data.get('tipo', rental.tipo)
    rental.data_inicio = data.get('data_inicio', rental.data_inicio)
    rental.data_fim = data.get('data_fim', rental.data_fim)
    rental.valor_aluguel = data.get('valor_aluguel', rental.valor_aluguel)
    rental.deposito = data.get('deposito', rental.deposito)
    rental.status = data.get('status', rental.status)
    db.session.commit()
    return jsonify({'message': 'Aluguel atualizado'}), 200

@rentals_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_rental(id):
    rental = Aluguel.query.get_or_404(id)
    db.session.delete(rental)
    db.session.commit()
    return jsonify({'message': 'Aluguel deletado'}), 200

# Endpoints para Contratos
@rentals_bp.route('/<int:rental_id>/contracts', methods=['GET'])
@jwt_required()
def get_contracts(rental_id):
    contracts = Contrato.query.filter_by(aluguel_id=rental_id).all()
    return jsonify([{
        'id': c.id,
        'modelo': c.modelo,
        'data_assinatura': c.data_assinatura.isoformat() if c.data_assinatura else None,
        'termos': c.termos
    } for c in contracts]), 200

@rentals_bp.route('/<int:rental_id>/contracts', methods=['POST'])
@jwt_required()
def create_contract(rental_id):
    data = request.get_json()
    new_contract = Contrato(
        aluguel_id=rental_id,
        modelo=data.get('modelo'),
        data_assinatura=data.get('data_assinatura'),
        termos=data.get('termos')
    )
    db.session.add(new_contract)
    db.session.commit()
    return jsonify({'message': 'Contrato criado', 'id': new_contract.id}), 201

@rentals_bp.route('/<int:rental_id>/contracts/<int:contract_id>', methods=['PUT'])
@jwt_required()
def update_contract(rental_id, contract_id):
    contract = Contrato.query.filter_by(id=contract_id, aluguel_id=rental_id).first_or_404()
    data = request.get_json()
    contract.modelo = data.get('modelo', contract.modelo)
    contract.data_assinatura = data.get('data_assinatura', contract.data_assinatura)
    contract.termos = data.get('termos', contract.termos)
    db.session.commit()
    return jsonify({'message': 'Contrato atualizado'}), 200

@rentals_bp.route('/<int:rental_id>/contracts/<int:contract_id>', methods=['DELETE'])
@jwt_required()
def delete_contract(rental_id, contract_id):
    contract = Contrato.query.filter_by(id=contract_id, aluguel_id=rental_id).first_or_404()
    db.session.delete(contract)
    db.session.commit()
    return jsonify({'message': 'Contrato deletado'}), 200

# Endpoints para Pagamentos
@rentals_bp.route('/<int:rental_id>/payments', methods=['GET'])
@jwt_required()
def get_payments(rental_id):
    payments = Pagamento.query.filter_by(aluguel_id=rental_id).all()
    return jsonify([{
        'id': p.id,
        'valor': p.valor,
        'data_vencimento': p.data_vencimento.isoformat() if p.data_vencimento else None,
        'data_pagamento': p.data_pagamento.isoformat() if p.data_pagamento else None,
        'status': p.status
    } for p in payments]), 200

@rentals_bp.route('/<int:rental_id>/payments', methods=['POST'])
@jwt_required()
def create_payment(rental_id):
    data = request.get_json()
    new_payment = Pagamento(
        aluguel_id=rental_id,
        valor=data['valor'],
        data_vencimento=data.get('data_vencimento'),
        data_pagamento=data.get('data_pagamento'),
        status=data.get('status', 'pendente')
    )
    db.session.add(new_payment)
    db.session.commit()
    return jsonify({'message': 'Pagamento criado', 'id': new_payment.id}), 201

@rentals_bp.route('/<int:rental_id>/payments/<int:payment_id>', methods=['PUT'])
@jwt_required()
def update_payment(rental_id, payment_id):
    payment = Pagamento.query.filter_by(id=payment_id, aluguel_id=rental_id).first_or_404()
    data = request.get_json()
    payment.valor = data.get('valor', payment.valor)
    payment.data_vencimento = data.get('data_vencimento', payment.data_vencimento)
    payment.data_pagamento = data.get('data_pagamento', payment.data_pagamento)
    payment.status = data.get('status', payment.status)
    db.session.commit()
    return jsonify({'message': 'Pagamento atualizado'}), 200

@rentals_bp.route('/<int:rental_id>/payments/<int:payment_id>', methods=['DELETE'])
@jwt_required()
def delete_payment(rental_id, payment_id):
    payment = Pagamento.query.filter_by(id=payment_id, aluguel_id=rental_id).first_or_404()
    db.session.delete(payment)
    db.session.commit()
    return jsonify({'message': 'Pagamento deletado'}), 200

# Endpoints para Agendas
@rentals_bp.route('/<int:rental_id>/schedules', methods=['GET'])
@jwt_required()
def get_schedules(rental_id):
    schedules = Agenda.query.filter_by(aluguel_id=rental_id).all()
    return jsonify([{
        'id': s.id,
        'check_in': s.check_in.isoformat() if s.check_in else None,
        'check_out': s.check_out.isoformat() if s.check_out else None,
        'notas': s.notas
    } for s in schedules]), 200

@rentals_bp.route('/<int:rental_id>/schedules', methods=['POST'])
@jwt_required()
def create_schedule(rental_id):
    data = request.get_json()
    new_schedule = Agenda(
        aluguel_id=rental_id,
        check_in=data.get('check_in'),
        check_out=data.get('check_out'),
        notas=data.get('notas')
    )
    db.session.add(new_schedule)
    db.session.commit()
    return jsonify({'message': 'Agendamento criado', 'id': new_schedule.id}), 201

@rentals_bp.route('/<int:rental_id>/schedules/<int:schedule_id>', methods=['PUT'])
@jwt_required()
def update_schedule(rental_id, schedule_id):
    schedule = Agenda.query.filter_by(id=schedule_id, aluguel_id=rental_id).first_or_404()
    data = request.get_json()
    schedule.check_in = data.get('check_in', schedule.check_in)
    schedule.check_out = data.get('check_out', schedule.check_out)
    schedule.notas = data.get('notas', schedule.notas)
    db.session.commit()
    return jsonify({'message': 'Agendamento atualizado'}), 200

@rentals_bp.route('/<int:rental_id>/schedules/<int:schedule_id>', methods=['DELETE'])
@jwt_required()
def delete_schedule(rental_id, schedule_id):
    schedule = Agenda.query.filter_by(id=schedule_id, aluguel_id=rental_id).first_or_404()
    db.session.delete(schedule)
    db.session.commit()
    return jsonify({'message': 'Agendamento deletado'}), 200

# Função para gerar pagamentos automaticamente
@rentals_bp.route('/<int:rental_id>/generate_payments', methods=['POST'])
@jwt_required()
def generate_payments(rental_id):
    rental = Aluguel.query.get_or_404(rental_id)
    if not rental.data_inicio or not rental.data_fim or not rental.valor_aluguel:
        return jsonify({'error': 'Dados insuficientes para gerar pagamentos'}), 400

    # Deletar pagamentos existentes para evitar duplicatas
    Pagamento.query.filter_by(aluguel_id=rental_id).delete()

    start_date = rental.data_inicio
    end_date = rental.data_fim
    amount = rental.valor_aluguel

    payments = []
    current_date = start_date

    if rental.tipo == 'anual':
        # Pagamentos mensais
        while current_date < end_date:
            due_date = current_date.replace(day=1) + timedelta(days=32)
            due_date = due_date.replace(day=1)  # Primeiro dia do próximo mês
            if due_date > end_date:
                break
            payment = Pagamento(
                aluguel_id=rental_id,
                valor=amount,
                data_vencimento=due_date,
                status='pendente'
            )
            payments.append(payment)
            current_date = due_date
    elif rental.tipo == 'sazonal':
        # Pagamentos trimestrais
        while current_date < end_date:
            due_date = current_date + timedelta(days=90)
            if due_date > end_date:
                break
            payment = Pagamento(
                aluguel_id=rental_id,
                valor=amount,
                data_vencimento=due_date,
                status='pendente'
            )
            payments.append(payment)
            current_date = due_date

    db.session.add_all(payments)
    db.session.commit()
    return jsonify({'message': f'{len(payments)} pagamentos gerados'}), 201
# Endpoint to send payment reminders for due payments
@rentals_bp.route('/send_payment_reminders', methods=['POST'])
@jwt_required()
def send_payment_reminders():
    from datetime import date
    today = date.today()
    due_soon = today + timedelta(days=3)  # Remind 3 days before
    pending_payments = Pagamento.query.filter(
        Pagamento.status == 'pendente',
        Pagamento.data_vencimento <= due_soon,
        Pagamento.data_vencimento >= today
    ).all()

    sent_count = 0
    for payment in pending_payments:
        rental = payment.aluguel
        cliente = rental.cliente
        propriedade = rental.propriedade
        try:
            send_payment_reminder_email(cliente, propriedade, payment)
            sent_count += 1
        except Exception as e:
            # Log error, but continue
            print(f"Error sending email to {cliente.email}: {e}")

    return jsonify({'message': f'{sent_count} lembretes de pagamento enviados'}), 200