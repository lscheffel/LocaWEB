from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

class Usuario(db.Model):
    """
    Modelo para usuários do sistema.
    """
    __tablename__ = 'usuarios'
    id = db.Column(db.Integer, primary_key=True)
    nome_usuario = db.Column(db.String(80), unique=True, nullable=False)  # Nome de usuário único
    email = db.Column(db.String(120), unique=True, nullable=False)  # Email único
    hash_senha = db.Column(db.String(128), nullable=False)  # Hash da senha
    papel = db.Column(db.String(20), nullable=False, default='usuario')  # Papel do usuário (ex: admin, usuario)
    criado_em = db.Column(db.DateTime, default=datetime.utcnow)  # Data de criação

class Cliente(db.Model):
    """
    Modelo para clientes do sistema imobiliário.
    """
    __tablename__ = 'clientes'
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)  # Nome do cliente
    email = db.Column(db.String(120), unique=True, nullable=False)  # Email único
    telefone = db.Column(db.String(20))  # Telefone de contato
    endereco = db.Column(db.Text)  # Endereço completo
    notas = db.Column(db.Text)  # Notas adicionais sobre o cliente
    estagio_vendas = db.Column(db.String(50), default='Prospecto')  # Estágio no funil de vendas
    criado_em = db.Column(db.DateTime, default=datetime.utcnow)  # Data de criação
    atualizado_em = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)  # Data de atualização

    # Relacionamento com notas
    notas_relacionadas = db.relationship('NotaCliente', backref='cliente', lazy=True)

class NotaCliente(db.Model):
    """
    Modelo para notas e histórico de clientes.
    """
    __tablename__ = 'notas_clientes'
    id = db.Column(db.Integer, primary_key=True)
    cliente_id = db.Column(db.Integer, db.ForeignKey('clientes.id'), nullable=False)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)  # Quem adicionou a nota
    nota = db.Column(db.Text, nullable=False)  # Conteúdo da nota
    criado_em = db.Column(db.DateTime, default=datetime.utcnow)  # Data de criação

    # Relacionamentos
    usuario = db.relationship('Usuario', backref='notas_clientes')

class Propriedade(db.Model):
    """
    Modelo para propriedades imobiliárias.
    """
    __tablename__ = 'propriedades'
    id = db.Column(db.Integer, primary_key=True)
    endereco = db.Column(db.Text, nullable=False)  # Endereço da propriedade
    tipo = db.Column(db.String(50))  # Tipo de propriedade (ex: casa, apartamento)
    tamanho = db.Column(db.Float)  # Tamanho em metros quadrados
    preco = db.Column(db.Float)  # Preço de venda ou aluguel
    descricao = db.Column(db.Text)  # Descrição detalhada
    fotos = db.Column(db.Text)  # JSON com URLs das fotos
    condicoes = db.Column(db.Text)  # Condições da propriedade
    infraestrutura = db.Column(db.Text)  # Infraestrutura disponível
    latitude = db.Column(db.Float)  # Latitude para localização
    longitude = db.Column(db.Float)  # Longitude para localização
    criado_em = db.Column(db.DateTime, default=datetime.utcnow)  # Data de criação
    atualizado_em = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)  # Data de atualização

class Aluguel(db.Model):
    """
    Modelo para aluguéis de propriedades.
    """
    __tablename__ = 'alugueis'
    id = db.Column(db.Integer, primary_key=True)
    propriedade_id = db.Column(db.Integer, db.ForeignKey('propriedades.id'), nullable=False)  # ID da propriedade
    cliente_id = db.Column(db.Integer, db.ForeignKey('clientes.id'), nullable=False)  # ID do cliente
    tipo = db.Column(db.String(20))  # Tipo de aluguel (anual/sazonal)
    data_inicio = db.Column(db.Date)  # Data de início do aluguel
    data_fim = db.Column(db.Date)  # Data de fim do aluguel
    valor_aluguel = db.Column(db.Float)  # Valor do aluguel
    deposito = db.Column(db.Float)  # Valor do depósito
    status = db.Column(db.String(20))  # Status do aluguel (ativo, finalizado, etc.)
    criado_em = db.Column(db.DateTime, default=datetime.utcnow)  # Data de criação
    atualizado_em = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)  # Data de atualização

    # Relacionamentos
    propriedade = db.relationship('Propriedade', backref='alugueis')  # Relacionamento com Propriedade
    cliente = db.relationship('Cliente', backref='alugueis')  # Relacionamento com Cliente

class ModeloContrato(db.Model):
    """
    Modelo para templates de contratos.
    """
    __tablename__ = 'modelos_contratos'
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)  # Nome do template
    conteudo = db.Column(db.Text, nullable=False)  # Conteúdo do template
    criado_em = db.Column(db.DateTime, default=datetime.utcnow)  # Data de criação

class Contrato(db.Model):
    """
    Modelo para contratos independentes.
    """
    __tablename__ = 'contratos'
    id = db.Column(db.Integer, primary_key=True)
    cliente_id = db.Column(db.Integer, db.ForeignKey('clientes.id'))  # ID do cliente (opcional)
    propriedade_id = db.Column(db.Integer, db.ForeignKey('propriedades.id'))  # ID da propriedade (opcional)
    modelo_id = db.Column(db.Integer, db.ForeignKey('modelos_contratos.id'))  # ID do template (opcional)
    titulo = db.Column(db.String(200), nullable=False)  # Título do contrato
    termos = db.Column(db.Text, nullable=False)  # Termos do contrato
    assinado = db.Column(db.Boolean, default=False)  # Se o contrato foi assinado
    data_assinatura = db.Column(db.Date)  # Data de assinatura
    criado_em = db.Column(db.DateTime, default=datetime.utcnow)  # Data de criação

    # Relacionamentos
    cliente = db.relationship('Cliente', backref='contratos')  # Relacionamento com Cliente
    propriedade = db.relationship('Propriedade', backref='contratos')  # Relacionamento com Propriedade
    modelo = db.relationship('ModeloContrato', backref='contratos')  # Relacionamento com ModeloContrato

class Pagamento(db.Model):
    """
    Modelo para pagamentos relacionados aos aluguéis.
    """
    __tablename__ = 'pagamentos'
    id = db.Column(db.Integer, primary_key=True)
    aluguel_id = db.Column(db.Integer, db.ForeignKey('alugueis.id'), nullable=False)  # ID do aluguel
    valor = db.Column(db.Float, nullable=False)  # Valor do pagamento
    data_vencimento = db.Column(db.Date)  # Data de vencimento
    data_pagamento = db.Column(db.Date)  # Data em que foi pago
    status = db.Column(db.String(20))  # Status do pagamento (pendente, pago, atrasado)

    # Relacionamento
    aluguel = db.relationship('Aluguel', backref='pagamentos')  # Relacionamento com Aluguel

class Agenda(db.Model):
    """
    Modelo para agendamentos de check-in e check-out.
    """
    __tablename__ = 'agendas'
    id = db.Column(db.Integer, primary_key=True)
    aluguel_id = db.Column(db.Integer, db.ForeignKey('alugueis.id'), nullable=False)  # ID do aluguel
    check_in = db.Column(db.DateTime)  # Data e hora de check-in
    check_out = db.Column(db.DateTime)  # Data e hora de check-out
    notas = db.Column(db.Text)  # Notas adicionais sobre o agendamento

    # Relacionamento
    aluguel = db.relationship('Aluguel', backref='agendas')  # Relacionamento com Aluguel