const { Funcionario } = require('../models/Funcionario');
const { validarFuncionario } = require('../validators/funcionarioValidator');
const { formatarData } = require('../utils/calculos');

function serializar(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    id: String(obj._id),
    nome: obj.nome,
    dataAdmissao: formatarData(obj.dataAdmissao),
    dataDemissao: obj.dataDemissao ? formatarData(obj.dataDemissao) : null,
    horaInicioExpediente: obj.horaInicioExpediente,
    horaFimExpediente: obj.horaFimExpediente,
    periodicidadeFechamento: obj.periodicidadeFechamento,
    criadoEm: obj.createdAt,
    atualizadoEm: obj.updatedAt,
  };
}

async function listarFuncionarios() {
  const lista = await Funcionario.find().sort({ dataAdmissao: 1, nome: 1 }).exec();
  return lista.map(serializar);
}

async function obterPorId(id) {
  const doc = await Funcionario.findById(id).exec();
  if (!doc) return null;
  return serializar(doc);
}

async function criarFuncionario(payload) {
  const resultado = validarFuncionario(payload);
  if (!resultado.valido) {
    const err = new Error(resultado.erros.join(' '));
    err.status = 400;
    err.erros = resultado.erros;
    throw err;
  }
  const doc = await Funcionario.create(resultado.dados);
  return serializar(doc);
}

async function atualizarFuncionario(id, payload) {
  const existente = await Funcionario.findById(id).exec();
  if (!existente) {
    const err = new Error('Funcionário não encontrado.');
    err.status = 404;
    throw err;
  }
  const mesclado = {
    nome: existente.nome,
    dataAdmissao: formatarData(existente.dataAdmissao),
    dataDemissao: existente.dataDemissao ? formatarData(existente.dataDemissao) : null,
    horaInicioExpediente: existente.horaInicioExpediente,
    horaFimExpediente: existente.horaFimExpediente,
    periodicidadeFechamento: existente.periodicidadeFechamento,
    ...payload,
  };
  const resultado = validarFuncionario(mesclado);
  if (!resultado.valido) {
    const err = new Error(resultado.erros.join(' '));
    err.status = 400;
    err.erros = resultado.erros;
    throw err;
  }
  Object.assign(existente, resultado.dados);
  await existente.save();
  return serializar(existente);
}

async function excluirFuncionario(id) {
  const doc = await Funcionario.findByIdAndDelete(id).exec();
  if (!doc) {
    const err = new Error('Funcionário não encontrado.');
    err.status = 404;
    throw err;
  }
  return serializar(doc);
}

module.exports = {
  listarFuncionarios,
  obterPorId,
  criarFuncionario,
  atualizarFuncionario,
  excluirFuncionario,
};