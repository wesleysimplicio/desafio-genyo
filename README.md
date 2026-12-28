# Desafio Genyo — CRUD de Funcionários

Aplicação web para cadastro, listagem, edição e exclusão de funcionários, desenvolvida conforme o desafio técnico Genyo. O backend expõe uma API REST em **Node.js** e **Express**, persiste dados em **MongoDB** (Mongoose) e serve a interface estática em `public/`. A interface usa **Bootstrap 5**, **jQuery** e **Moment.js** para interações, modais de confirmação e cálculos automáticos.

## Visão geral

- **Cadastro e edição** com validações no navegador e no servidor; persistência somente após confirmação em modal Bootstrap.
- **Listagem** ordenada pela data de admissão (da mais antiga para a mais recente), com mensagem quando não houver registros.
- **Exclusão** com modal de confirmação e atualização automática da tabela.
- **Cálculos automáticos** (Moment.js): dias trabalhados (quando há data de demissão) e horas por dia de expediente.

## Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior
- [Docker](https://www.docker.com/) e Docker Compose (recomendado para MongoDB local) **ou** uma instância MongoDB acessível

## Instalação

```bash
git clone https://github.com/wesleysimplicio/desafio-genyo.git
cd desafio-genyo
npm install
cp .env.example .env
```

Edite o arquivo `.env` e ajuste `MONGODB_URI` se necessário. **Não** commite o `.env` — ele está no `.gitignore`. O `.env.example` documenta apenas variáveis e valores de exemplo, sem credenciais reais.

### Subir o MongoDB com Docker

```bash
docker compose up -d
```

O serviço fica disponível em `mongodb://localhost:27017` (padrão do `.env.example`).

## Execução

```bash
npm start
```

A aplicação inicia em `http://localhost:3000` (ou na porta definida em `PORT`).

Modo desenvolvimento com recarga automática (Node 18+):

```bash
npm run dev
```

## Testes automatizados

Os testes usam **Jest**, **Supertest** e **mongodb-memory-server** (não exigem MongoDB externo):

```bash
npm test
```

Cobertura principal:

- Regras de validação (nome, datas, horários, periodicidade)
- Cálculos de dias trabalhados e horas por dia (Moment.js)
- CRUD completo e ordenação da listagem

## API REST

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/funcionarios` | Lista funcionários (ordem: data de admissão ascendente) |
| `GET` | `/api/funcionarios/:id` | Detalha um funcionário |
| `POST` | `/api/funcionarios` | Cria funcionário (corpo JSON) |
| `PUT` | `/api/funcionarios/:id` | Atualiza funcionário (mesclagem parcial com validação do registro completo) |
| `DELETE` | `/api/funcionarios/:id` | Remove funcionário |

### Corpo JSON (criação / atualização)

```json
{
  "nome": "Maria Silva",
  "dataAdmissao": "2024-01-10",
  "dataDemissao": null,
  "horaInicioExpediente": "08:00",
  "horaFimExpediente": "17:30",
  "periodicidadeFechamento": "Mensal"
}
```

`dataDemissao` pode ser `null` ou omitida para funcionário ativo. `periodicidadeFechamento` aceita: `Mensal`, `Bimestral`, `Trimestral`, `Semestral`, `Anual`.

Respostas de erro retornam `sucesso: false`, `mensagem` e, quando aplicável, `erros` (array de mensagens).

## Estrutura do projeto

```
src/
  config/         Conexão MongoDB
  models/         Schema Mongoose
  validators/     Validação de negócio (reutilizada pelos serviços)
  utils/          Cálculos com Moment.js
  services/       Regras de aplicação e serialização
  controllers/    HTTP
  routes/         Rotas da API
  app.js          Factory Express (estática + API)
  server.js       Bootstrap e listen
public/           HTML, CSS, jQuery + Moment.js + Bootstrap
tests/            Testes Jest
```

## Decisões técnicas

- **Camadas separadas** (`validators` → `services` → `controllers`) mantêm a API testável e alinhada às regras do desafio.
- **Validação dupla** (frontend antes do modal; backend antes do MongoDB) garante feedback rápido e segurança mesmo em chamadas diretas à API.
- **Dias trabalhados** calculados de forma **inclusiva** (admissão e demissão contam como dias no período), via `moment.diff(..., 'days') + 1`.
- **Horas por dia** consideram expediente no mesmo dia, sem intervalos, com apresentação legível em português.
- **Testes de integração** com banco em memória evitam dependência de Docker na CI e não expõem credenciais.

## Licença

MIT