# LocaWEB - Painel de Gerenciamento Imobiliário

## Descrição

LocaWEB é um painel web modular e minimalista para gerenciamento imobiliário completo. Construído com Python Flask (backend), SQLite3 (banco de dados), React (frontend) e Material-UI (MUI) para uma estética profissional, sofisticada e ousada. O sistema enfatiza a modularidade, permitindo a fácil adição de ferramentas/módulos via links no portal principal.

## Instalação

### Pré-requisitos

- Python 3.8 ou superior
- Node.js 16 ou superior
- Git

### Backend

1. Navegue até o diretório backend:
   ```
   cd backend
   ```

2. Instale as dependências:
   ```
   pip install -r requirements.txt
   ```

3. Execute o servidor backend:
   ```
   python run.py
   ```

### Frontend

1. Navegue até o diretório frontend:
   ```
   cd frontend
   ```

2. Instale as dependências:
   ```
   npm install
   ```

3. Execute o servidor de desenvolvimento:
   ```
   npm start
   ```

O frontend estará disponível em http://localhost:3000 e o backend em http://localhost:5000 (ou conforme configurado).

## Configuração

### Banco de Dados

O sistema utiliza SQLite3 por padrão para simplicidade e portabilidade. O banco de dados é criado automaticamente na primeira execução.

Para configurações avançadas, edite o arquivo `backend/config.py`:

- `SECRET_KEY`: Chave secreta para JWT.
- `DATABASE_URI`: URI do banco de dados (padrão: SQLite).
- Outras configurações de segurança e performance.

### Autenticação

O sistema utiliza JWT para autenticação. Usuários são criados via API ou diretamente no banco.

## Uso do Sistema

1. Acesse o frontend em http://localhost:3000.
2. Faça login com credenciais válidas.
3. Navegue pelo dashboard principal para acessar os módulos:
   - **Clientes**: Gerencie clientes, funil de vendas e acompanhamento.
   - **Propriedades**: Cadastre propriedades, faça upload de fotos e visualize no mapa.
   - **Aluguéis**: Controle contratos de aluguel, agendas e pagamentos.
   - **Relatórios**: Visualize análises e métricas.

## Módulos Implementados

### Módulo de Clientes
- Registro e gerenciamento de clientes.
- Sistema de acompanhamento (notas, histórico).
- Visualização de funil de vendas.
- Quadro Kanban para gerenciamento de leads.

### Módulo de Propriedades
- Cadastro de propriedades (endereço, tipo, tamanho, preço).
- Upload de fotos e galeria.
- Gerenciamento de dados (condições, infraestrutura).
- Integração com mapas (ex.: Google Maps API para localização).

### Módulo de Aluguéis
- Tipos de aluguel: anual e sazonal.
- Associação com clientes e contratos.
- Gerenciamento de agendas (check-in/out, disponibilidade).
- Cálculos de datas de vencimento e notificações.
- Sistema de cobrança (gerar faturas, rastrear pagamentos).
- Modelos de contrato e geração.

### Módulo de Relatórios
- Dashboards para análises (receita, taxas de ocupação).
- Relatórios customizáveis.

## Guia para Futuras Expansões

### Adicionando Novos Módulos

1. **Backend**:
   - Crie um novo blueprint em `backend/blueprints/`.
   - Defina modelos em `backend/models.py` se necessário.
   - Adicione rotas RESTful.

2. **Frontend**:
   - Crie um novo componente React em `frontend/src/components/`.
   - Adicione links no dashboard principal (`frontend/src/components/Dashboard.js`).
   - Use MUI para manter a consistência visual.

3. **Banco de Dados**:
   - Atualize os esquemas em `backend/models.py`.
   - Execute migrações se necessário.

### Integrações

- **Pagamentos**: Integre gateways como Stripe ou PayPal.
- **Email**: Adicione notificações via SendGrid ou similar.
- **Mapas**: Expanda a integração com Google Maps ou OpenStreetMap.
- **Calendários**: Sincronize com Google Calendar ou Outlook.

### Melhores Práticas

- Mantenha a modularidade: Cada módulo deve ser independente.
- Segurança: Valide entradas, use HTTPS em produção.
- Performance: Otimize consultas, use cache quando necessário.
- Testes: Adicione testes unitários e de integração.

### Contribuição

Para contribuir:
1. Faça fork do repositório.
2. Crie uma branch para sua feature.
3. Faça commit das mudanças.
4. Abra um pull request.

## Licença

Este projeto está sob a licença MIT.

## Suporte

Para dúvidas ou suporte, abra uma issue no repositório ou entre em contato com a equipe de desenvolvimento.