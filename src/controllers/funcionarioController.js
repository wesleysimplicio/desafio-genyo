const funcionarioService = require('../services/funcionarioService');

function responderErro(res, err) {
  const status = err.status || 500;
  const body = {
    sucesso: false,
    mensagem: err.message || 'Erro interno do servidor.',
  };
  if (err.erros) {
    body.erros = err.erros;
  }
  res.status(status).json(body);
}

async function listar(req, res) {
  try {
    const funcionarios = await funcionarioService.listarFuncionarios();
    res.json({ sucesso: true, dados: funcionarios });
  } catch (err) {
    responderErro(res, err);
  }
}

async function obter(req, res) {
  try {
    const funcionario = await funcionarioService.obterPorId(req.params.id);
    if (!funcionario) {
      return res.status(404).json({
        sucesso: false,
        mensagem: 'Funcionário não encontrado.',
      });
    }
    res.json({ sucesso: true, dados: funcionario });
  } catch (err) {
    responderErro(res, err);
  }
}

async function criar(req, res) {
  try {
    const funcionario = await funcionarioService.criarFuncionario(req.body);
    res.status(201).json({ sucesso: true, dados: funcionario });
  } catch (err) {
    responderErro(res, err);
  }
}

async function atualizar(req, res) {
  try {
    const funcionario = await funcionarioService.atualizarFuncionario(
      req.params.id,
      req.body
    );
    res.json({ sucesso: true, dados: funcionario });
  } catch (err) {
    responderErro(res, err);
  }
}

async function remover(req, res) {
  try {
    const funcionario = await funcionarioService.excluirFuncionario(req.params.id);
    res.json({ sucesso: true, dados: funcionario });
  } catch (err) {
    responderErro(res, err);
  }
}

module.exports = {
  listar,
  obter,
  criar,
  atualizar,
  remover,
};