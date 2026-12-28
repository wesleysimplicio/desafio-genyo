const request = require('supertest');
const { createApp } = require('../src/app');
const {
  connectTestDatabase,
  disconnectTestDatabase,
  clearFuncionarios,
} = require('./helpers/testDb');

const app = createApp();

const base = {
  nome: 'Ana Costa',
  dataAdmissao: '2023-01-15',
  dataDemissao: null,
  horaInicioExpediente: '09:00',
  horaFimExpediente: '18:00',
  periodicidadeFechamento: 'Mensal',
};

beforeAll(async () => {
  await connectTestDatabase();
});

afterAll(async () => {
  await disconnectTestDatabase();
});

beforeEach(async () => {
  await clearFuncionarios();
});

describe('API /api/funcionarios', () => {
  it('cria funcionário válido', async () => {
    const res = await request(app).post('/api/funcionarios').send(base).expect(201);
    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados.nome).toBe(base.nome);
    expect(res.body.dados.id).toBeDefined();
  });

  it('bloqueia criação com dados inválidos', async () => {
    const res = await request(app)
      .post('/api/funcionarios')
      .send({ ...base, nome: 'Pedro123' })
      .expect(400);
    expect(res.body.sucesso).toBe(false);
    expect(res.body.erros).toBeDefined();
  });

  it('bloqueia demissão anterior à admissão e periodicidade inválida', async () => {
    const demissao = await request(app)
      .post('/api/funcionarios')
      .send({ ...base, dataAdmissao: '2024-12-01', dataDemissao: '2024-01-01' })
      .expect(400);
    expect(demissao.body.erros.join(' ')).toMatch(/admissão/i);

    const periodicidade = await request(app)
      .post('/api/funcionarios')
      .send({ ...base, periodicidadeFechamento: 'Quinzenal' })
      .expect(400);
    expect(periodicidade.body.erros).toBeDefined();
  });

  it('bloqueia hora fim anterior à hora início', async () => {
    const res = await request(app)
      .post('/api/funcionarios')
      .send({
        ...base,
        horaInicioExpediente: '18:00',
        horaFimExpediente: '08:00',
      })
      .expect(400);
    expect(res.body.erros.join(' ')).toMatch(/hora de fim/i);
  });

  it('lista funcionários ordenados por data de admissão (antiga → recente)', async () => {
    await request(app)
      .post('/api/funcionarios')
      .send({ ...base, nome: 'Recente', dataAdmissao: '2024-06-01' });
    await request(app)
      .post('/api/funcionarios')
      .send({ ...base, nome: 'Antiga', dataAdmissao: '2020-01-01' });
    await request(app)
      .post('/api/funcionarios')
      .send({ ...base, nome: 'Meio', dataAdmissao: '2022-05-10' });

    const res = await request(app).get('/api/funcionarios').expect(200);
    const nomes = res.body.dados.map((f) => f.nome);
    expect(nomes).toEqual(['Antiga', 'Meio', 'Recente']);
  });

  it('realiza CRUD completo', async () => {
    const criado = await request(app).post('/api/funcionarios').send(base).expect(201);
    const id = criado.body.dados.id;

    await request(app).get(`/api/funcionarios/${id}`).expect(200);

    const atualizado = await request(app)
      .put(`/api/funcionarios/${id}`)
      .send({ nome: 'Ana Costa Souza', periodicidadeFechamento: 'Anual' })
      .expect(200);
    expect(atualizado.body.dados.nome).toBe('Ana Costa Souza');
    expect(atualizado.body.dados.periodicidadeFechamento).toBe('Anual');

    await request(app).delete(`/api/funcionarios/${id}`).expect(200);
    await request(app).get(`/api/funcionarios/${id}`).expect(404);
  });

  it('retorna 404 ao atualizar ou excluir inexistente', async () => {
    const fake = '507f1f77bcf86cd799439011';
    await request(app).put(`/api/funcionarios/${fake}`).send({ nome: 'Sem Registro' }).expect(404);
    await request(app).delete(`/api/funcionarios/${fake}`).expect(404);
  });

  it('lista vazia quando não há registros', async () => {
    const res = await request(app).get('/api/funcionarios').expect(200);
    expect(res.body.dados).toEqual([]);
  });
});