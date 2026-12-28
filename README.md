# Desafio Genyo — CRUD de Funcionários

Aplicação web para cadastro, listagem, edição e exclusão de funcionários, desenvolvida conforme o desafio técnico Genyo. O backend expõe uma API REST em **Node.js** e **Express**, persiste dados em **MongoDB** (Mongoose) e serve a interface estática em `public/`. A interface usa **Bootstrap 5**, **jQuery** e **Moment.js** para interações, modais de confirmação e cálculos automáticos.

## Visão geral

- **Cadastro e edição** com validações no navegador e no servidor; persistência somente após confirmação em modal Bootstrap.
- **Listagem** ordenada pela data de admissão (da mais antiga para a mais recente), com mensagem quando não houver registros.
- **Exclusão** com modal de confirmação e atualização automática da tabela.
- **Cálculos automáticos** (Moment.js): dias trabalhados (quando há data de demissão) e horas por dia de expediente.

## Pré-requisitos

**Forma recomendada (avaliação rápida):** apenas [Docker](https://www.docker.com/) com Docker Compose v2 — não é necessário instalar Node.js nem criar `.env`.

**Execução local com Node.js:** [Node.js](https://nodejs.org/) 18+, MongoDB acessível (ou somente o serviço `mongodb` do Compose) e arquivo `.env` baseado em `.env.example`.

## Execução com Docker (recomendado)

Na raiz do repositório, um comando sobe **MongoDB** e a **aplicação** (API + interface):

```bash
git clone https://github.com/wesleysimplicio/desafio-genyo.git
cd desafio-genyo
docker compose up --build
```

Abra **[http://localhost:3000](http://localhost:3000)** no navegador.

- O serviço `mongodb` usa `mongo:7`, volume persistente e *healthcheck* antes de iniciar o `app`.
- O serviço `app` é construído pelo `Dockerfile` (Node LTS slim, `npm ci --omit=dev`) e recebe `MONGODB_URI` apontando para `mongodb://mongodb:27017/desafio_genyo` por padrão — **sem credenciais** no repositório.
- Para rodar em segundo plano: `docker compose up --build -d`. Para parar: `docker compose down`.

Opcional: defina `MONGODB_URI` no ambiente do host antes do `compose up` se precisar de outro banco (o valor padrão já atende a avaliação local).

## Execução local (Node.js)

```bash
git clone https://github.com/wesleysimplicio/desafio-genyo.git
cd desafio-genyo
npm install
cp .env.example .env
```

Edite o `.env` e ajuste `MONGODB_URI` se necessário. **Não** commite o `.env`. O `.env.example` documenta apenas variáveis de exemplo.

### Apenas MongoDB via Docker (desenvolvimento local)

```bash
docker compose up -d mongodb
```

Conexão padrão: `mongodb://localhost:27017/desafio_genyo`.

### Iniciar a aplicação

```bash
npm start
```

Interface e API em `http://localhost:3000` (ou na porta `PORT`).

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
Dockerfile        Imagem de produção da aplicação
docker-compose.yml MongoDB + app (avaliação em um comando)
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
- **Docker** empacota a aplicação em imagem slim (Node LTS) com dependências de produção; o Compose aguarda o *healthcheck* do MongoDB antes de subir o `app`, permitindo avaliação com `docker compose up --build` sem `.env` manual.

## Licença

MIT