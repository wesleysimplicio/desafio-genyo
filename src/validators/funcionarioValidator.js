const moment = require('moment');
const { PERIODICIDADES } = require('../models/Funcionario');
const { DATE_FORMAT, TIME_FORMAT } = require('../utils/calculos');

const DIGITOS_NOME = /\d/;

function validarFuncionario(payload, { parcial = false } = {}) {
  const erros = [];
  const dados = payload && typeof payload === 'object' ? { ...payload } : {};

  const nome = typeof dados.nome === 'string' ? dados.nome.trim() : dados.nome;
  if (!parcial || dados.nome !== undefined) {
    if (!nome) {
      erros.push('O nome do funcionário é obrigatório.');
    } else if (DIGITOS_NOME.test(nome)) {
      erros.push('O nome não pode conter números.');
    }
  }

  let dataAdmissao = dados.dataAdmissao;
  if (dataAdmissao instanceof Date) {
    dataAdmissao = moment(dataAdmissao).format(DATE_FORMAT);
  }
  if (!parcial || dados.dataAdmissao !== undefined) {
    const adm = moment(dataAdmissao, DATE_FORMAT, true);
    if (!dataAdmissao || !adm.isValid()) {
      erros.push('A data de admissão é obrigatória e deve estar no formato válido.');
    }
  }

  let dataDemissao = dados.dataDemissao;
  const demissaoVazia =
    dataDemissao === null ||
    dataDemissao === undefined ||
    dataDemissao === '' ||
    dataDemissao === 'null';
  if (dataDemissao instanceof Date) {
    dataDemissao = moment(dataDemissao).format(DATE_FORMAT);
  }
  if (!demissaoVazia && typeof dataDemissao === 'string') {
    dataDemissao = dataDemissao.trim();
    if (dataDemissao === '') {
      dataDemissao = null;
    }
  }
  const admissaoMoment = moment(dataAdmissao, DATE_FORMAT, true);
  const demissaoMoment =
    demissaoVazia || !dataDemissao
      ? null
      : moment(dataDemissao, DATE_FORMAT, true);

  if (!demissaoVazia && dataDemissao && (!demissaoMoment || !demissaoMoment.isValid())) {
    erros.push('A data de demissão informada é inválida.');
  }

  if (
    admissaoMoment.isValid() &&
    demissaoMoment &&
    demissaoMoment.isValid() &&
    admissaoMoment.isAfter(demissaoMoment, 'day')
  ) {
    erros.push('A data de admissão não pode ser posterior à data de demissão.');
  }

  const horaInicio = dados.horaInicioExpediente;
  const horaFim = dados.horaFimExpediente;

  if (!parcial || dados.horaInicioExpediente !== undefined) {
    const hi = moment(horaInicio, TIME_FORMAT, true);
    if (!horaInicio || !hi.isValid()) {
      erros.push('A hora de início do expediente é obrigatória (formato HH:mm).');
    }
  }

  if (!parcial || dados.horaFimExpediente !== undefined) {
    const hf = moment(horaFim, TIME_FORMAT, true);
    if (!horaFim || !hf.isValid()) {
      erros.push('A hora de fim do expediente é obrigatória (formato HH:mm).');
    }
  }

  const hiMoment = moment(horaInicio, TIME_FORMAT, true);
  const hfMoment = moment(horaFim, TIME_FORMAT, true);
  if (hiMoment.isValid() && hfMoment.isValid() && hfMoment.isBefore(hiMoment)) {
    erros.push('A hora de fim do expediente não pode ser anterior à hora de início.');
  }

  const periodicidade = dados.periodicidadeFechamento;
  if (!parcial || dados.periodicidadeFechamento !== undefined) {
    if (!periodicidade) {
      erros.push('A periodicidade do fechamento é obrigatória.');
    } else if (!PERIODICIDADES.includes(periodicidade)) {
      erros.push(
        `Periodicidade inválida. Valores permitidos: ${PERIODICIDADES.join(', ')}.`
      );
    }
  }

  if (erros.length > 0) {
    return { valido: false, erros };
  }

  const normalizado = {
    nome,
    dataAdmissao: admissaoMoment.startOf('day').toDate(),
    dataDemissao:
      demissaoMoment && demissaoMoment.isValid()
        ? demissaoMoment.startOf('day').toDate()
        : null,
    horaInicioExpediente: horaInicio,
    horaFimExpediente: horaFim,
    periodicidadeFechamento: periodicidade,
  };

  return { valido: true, erros: [], dados: normalizado };
}

module.exports = { validarFuncionario, PERIODICIDADES };