const { validarFuncionario } = require('../src/validators/funcionarioValidator');

const payloadValido = {
  nome: 'Maria Silva',
  dataAdmissao: '2024-03-01',
  dataDemissao: null,
  horaInicioExpediente: '08:00',
  horaFimExpediente: '17:00',
  periodicidadeFechamento: 'Mensal',
};

describe('validarFuncionario', () => {
  it('aceita dados válidos completos', () => {
    const r = validarFuncionario(payloadValido);
    expect(r.valido).toBe(true);
    expect(r.dados.nome).toBe('Maria Silva');
    expect(r.dados.dataDemissao).toBeNull();
  });

  it('rejeita nome com números', () => {
    const r = validarFuncionario({ ...payloadValido, nome: 'João 2' });
    expect(r.valido).toBe(false);
    expect(r.erros.some((e) => e.includes('números'))).toBe(true);
  });

  it('rejeita nome composto apenas por dígitos', () => {
    const r = validarFuncionario({ ...payloadValido, nome: '123456' });
    expect(r.valido).toBe(false);
    expect(r.erros.some((e) => e.includes('números'))).toBe(true);
  });

  it('rejeita campos obrigatórios ausentes', () => {
    expect(validarFuncionario({}).valido).toBe(false);
    const semHora = { ...payloadValido };
    delete semHora.horaFimExpediente;
    expect(validarFuncionario(semHora).valido).toBe(false);
  });

  it('aceita demissão no mesmo dia da admissão', () => {
    const r = validarFuncionario({
      ...payloadValido,
      dataAdmissao: '2024-01-15',
      dataDemissao: '2024-01-15',
    });
    expect(r.valido).toBe(true);
  });

  it('rejeita horários fora do formato HH:mm', () => {
    const r = validarFuncionario({
      ...payloadValido,
      horaInicioExpediente: '25:00',
      horaFimExpediente: '99:99',
    });
    expect(r.valido).toBe(false);
  });

  it('rejeita nome vazio', () => {
    const r = validarFuncionario({ ...payloadValido, nome: '   ' });
    expect(r.valido).toBe(false);
  });

  it('rejeita admissão posterior à demissão', () => {
    const r = validarFuncionario({
      ...payloadValido,
      dataAdmissao: '2024-06-01',
      dataDemissao: '2024-01-01',
    });
    expect(r.valido).toBe(false);
    expect(r.erros.some((e) => e.includes('admissão'))).toBe(true);
  });

  it('rejeita hora fim anterior à hora início', () => {
    const r = validarFuncionario({
      ...payloadValido,
      horaInicioExpediente: '10:00',
      horaFimExpediente: '09:00',
    });
    expect(r.valido).toBe(false);
    expect(r.erros.some((e) => e.includes('hora de fim'))).toBe(true);
  });

  it('permite hora fim igual à hora início', () => {
    const r = validarFuncionario({
      ...payloadValido,
      horaInicioExpediente: '09:00',
      horaFimExpediente: '09:00',
    });
    expect(r.valido).toBe(true);
  });

  it('rejeita periodicidade inválida', () => {
    const r = validarFuncionario({
      ...payloadValido,
      periodicidadeFechamento: 'Semanal',
    });
    expect(r.valido).toBe(false);
  });

  it('aceita apenas as cinco periodicidades permitidas', () => {
    for (const p of ['Mensal', 'Bimestral', 'Trimestral', 'Semestral', 'Anual']) {
      const r = validarFuncionario({ ...payloadValido, periodicidadeFechamento: p });
      expect(r.valido).toBe(true);
    }
  });
});