/* global moment, bootstrap, $ */

moment.locale('pt-br');

const DATE_FORMAT = 'YYYY-MM-DD';
const TIME_FORMAT = 'HH:mm';
const PERIODICIDADES = ['Mensal', 'Bimestral', 'Trimestral', 'Semestral', 'Anual'];
const DIGITOS_NOME = /\d/;

const modalSalvar = new bootstrap.Modal(document.getElementById('modal-confirmar-salvar'));
const modalExcluir = new bootstrap.Modal(document.getElementById('modal-confirmar-excluir'));

let payloadPendente = null;
let idExclusaoPendente = null;

function exibirAlerta(tipo, mensagens) {
  const lista = Array.isArray(mensagens) ? mensagens : [mensagens];
  const html = lista.map((m) => `<div>${m}</div>`).join('');
  $('#alert-container').html(
    `<div class="alert alert-${tipo} alert-dismissible fade show" role="alert">${html}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Fechar"></button>
    </div>`
  );
}

function limparAlertas() {
  $('#alert-container').empty();
}

function limparErrosFormulario() {
  $('#form-funcionario .is-invalid').removeClass('is-invalid');
}

function marcarErro(campoId, mensagem) {
  const $campo = $(`#${campoId}`);
  $campo.addClass('is-invalid');
  const feedbackId = {
    nome: 'erro-nome',
    dataAdmissao: 'erro-dataAdmissao',
    dataDemissao: 'erro-dataDemissao',
    horaInicioExpediente: 'erro-horaInicio',
    horaFimExpediente: 'erro-horaFim',
    periodicidadeFechamento: 'erro-periodicidade',
  }[campoId];
  if (feedbackId) {
    $(`#${feedbackId}`).text(mensagem);
  }
}

function formatarDataExibicao(iso) {
  if (!iso) return '—';
  const m = moment(iso, DATE_FORMAT, true);
  return m.isValid() ? m.format('DD/MM/YYYY') : iso;
}

function formatarHoraExibicao(hhmm) {
  if (!hhmm) return '—';
  return hhmm;
}

function calcularDiasTrabalhados(dataAdmissao, dataDemissao) {
  if (!dataAdmissao || !dataDemissao) {
    return null;
  }
  const inicio = moment(dataAdmissao, DATE_FORMAT, true);
  const fim = moment(dataDemissao, DATE_FORMAT, true);
  if (!inicio.isValid() || !fim.isValid() || fim.isBefore(inicio, 'day')) {
    return null;
  }
  return fim.diff(inicio, 'days') + 1;
}

function calcularHorasPorDia(horaInicio, horaFim) {
  if (!horaInicio || !horaFim) {
    return null;
  }
  const inicio = moment(horaInicio, TIME_FORMAT, true);
  const fim = moment(horaFim, TIME_FORMAT, true);
  if (!inicio.isValid() || !fim.isValid()) {
    return null;
  }
  const minutos = fim.diff(inicio, 'minutes');
  if (minutos < 0) {
    return null;
  }
  const horas = Math.floor(minutos / 60);
  const mins = minutos % 60;
  if (horas === 0 && mins === 0) {
    return '0 minutos';
  }
  if (horas === 0) {
    return `${mins} ${mins === 1 ? 'minuto' : 'minutos'}`;
  }
  if (mins === 0) {
    return `${horas} ${horas === 1 ? 'hora' : 'horas'}`;
  }
  return `${horas} ${horas === 1 ? 'hora' : 'horas'} e ${mins} ${mins === 1 ? 'minuto' : 'minutos'}`;
}

function bloquearDigitosNoNome(valor) {
  return valor.replace(/\d/g, '');
}

function atualizarCalculosAutomaticos() {
  const adm = $('#dataAdmissao').val();
  const dem = $('#dataDemissao').val();
  const diasGrupo = $('#dias-trabalhados-grupo');
  const diasBox = $('#dias-trabalhados-box');
  if (!dem) {
    diasGrupo.addClass('d-none');
    diasBox.removeClass('ativo').addClass('text-muted').empty();
  } else {
    diasGrupo.removeClass('d-none');
    const total = calcularDiasTrabalhados(adm, dem);
    if (total === null) {
      diasBox.removeClass('ativo').addClass('text-muted').text('Datas inválidas para cálculo.');
    } else {
      diasBox
        .addClass('ativo')
        .removeClass('text-muted')
        .text(`${total} ${total === 1 ? 'dia trabalhado' : 'dias trabalhados'}`);
    }
  }

  const hi = $('#horaInicioExpediente').val();
  const hf = $('#horaFimExpediente').val();
  const horasBox = $('#horas-dia-box');
  const textoHoras = calcularHorasPorDia(hi, hf);
  if (!hi || !hf) {
    horasBox
      .removeClass('ativo')
      .addClass('text-muted')
      .text('Informe início e fim do expediente para calcular.');
  } else if (textoHoras === null) {
    horasBox
      .removeClass('ativo')
      .addClass('text-muted')
      .text('Horário inválido ou fim anterior ao início.');
  } else {
    horasBox.addClass('ativo').removeClass('text-muted').text(textoHoras);
  }
}

function validarFormularioCliente() {
  limparErrosFormulario();
  const erros = [];

  const nome = $('#nome').val().trim();
  if (!nome) {
    erros.push('O nome do funcionário é obrigatório.');
    marcarErro('nome', 'Nome obrigatório.');
  } else if (DIGITOS_NOME.test(nome)) {
    erros.push('O nome não pode conter números.');
    marcarErro('nome', 'Não use números no nome.');
  }

  const dataAdmissao = $('#dataAdmissao').val();
  const dataDemissao = $('#dataDemissao').val();
  const adm = moment(dataAdmissao, DATE_FORMAT, true);
  if (!dataAdmissao || !adm.isValid()) {
    erros.push('A data de admissão é obrigatória.');
    marcarErro('dataAdmissao', 'Informe a data de admissão.');
  }
  const dem = dataDemissao ? moment(dataDemissao, DATE_FORMAT, true) : null;
  if (dataDemissao && (!dem || !dem.isValid())) {
    erros.push('A data de demissão informada é inválida.');
    marcarErro('dataDemissao', 'Data inválida.');
  }
  if (adm.isValid() && dem && dem.isValid() && adm.isAfter(dem, 'day')) {
    erros.push('A data de admissão não pode ser posterior à data de demissão.');
    marcarErro('dataAdmissao', 'Admissão posterior à demissão.');
    marcarErro('dataDemissao', 'Demissão anterior à admissão.');
  }

  const horaInicio = $('#horaInicioExpediente').val();
  const horaFim = $('#horaFimExpediente').val();
  const hi = moment(horaInicio, TIME_FORMAT, true);
  const hf = moment(horaFim, TIME_FORMAT, true);
  if (!horaInicio || !hi.isValid()) {
    erros.push('A hora de início do expediente é obrigatória.');
    marcarErro('horaInicioExpediente', 'Informe HH:mm.');
  }
  if (!horaFim || !hf.isValid()) {
    erros.push('A hora de fim do expediente é obrigatória.');
    marcarErro('horaFimExpediente', 'Informe HH:mm.');
  }
  if (hi.isValid() && hf.isValid() && hf.isBefore(hi)) {
    erros.push('A hora de fim não pode ser anterior à hora de início.');
    marcarErro('horaFimExpediente', 'Fim anterior ao início.');
  }

  const periodicidade = $('#periodicidadeFechamento').val();
  if (!periodicidade) {
    erros.push('A periodicidade do fechamento é obrigatória.');
    marcarErro('periodicidadeFechamento', 'Selecione uma opção.');
  } else if (!PERIODICIDADES.includes(periodicidade)) {
    erros.push('Periodicidade inválida.');
    marcarErro('periodicidadeFechamento', 'Valor não permitido.');
  }

  return { valido: erros.length === 0, erros };
}

function coletarPayload() {
  const dataDemissao = $('#dataDemissao').val();
  return {
    nome: $('#nome').val().trim(),
    dataAdmissao: $('#dataAdmissao').val(),
    dataDemissao: dataDemissao || null,
    horaInicioExpediente: $('#horaInicioExpediente').val(),
    horaFimExpediente: $('#horaFimExpediente').val(),
    periodicidadeFechamento: $('#periodicidadeFechamento').val(),
  };
}

function montarResumoModal(dados) {
  const dias =
    dados.dataDemissao != null
      ? calcularDiasTrabalhados(dados.dataAdmissao, dados.dataDemissao)
      : null;
  const horas = calcularHorasPorDia(dados.horaInicioExpediente, dados.horaFimExpediente);
  const linhas = [
    ['Nome', dados.nome],
    ['Data de admissão', formatarDataExibicao(dados.dataAdmissao)],
    [
      'Data de demissão',
      dados.dataDemissao ? formatarDataExibicao(dados.dataDemissao) : 'Ativo (sem demissão)',
    ],
    [
      'Expediente',
      `${formatarHoraExibicao(dados.horaInicioExpediente)} às ${formatarHoraExibicao(dados.horaFimExpediente)}`,
    ],
    ['Periodicidade do fechamento', dados.periodicidadeFechamento],
  ];
  if (dias !== null) {
    linhas.push(['Dias trabalhados', `${dias} dia(s)`]);
  }
  if (horas) {
    linhas.push(['Horas por dia', horas]);
  }
  return linhas
    .map(
      ([dt, dd]) =>
        `<dt class="col-sm-4">${dt}</dt><dd class="col-sm-8">${$('<span>').text(dd).html()}</dd>`
    )
    .join('');
}

function resetFormulario() {
  $('#form-funcionario')[0].reset();
  $('#funcionario-id').val('');
  $('#form-titulo').text('Cadastrar funcionário');
  limparErrosFormulario();
  atualizarCalculosAutomaticos();
}

function irParaFormulario() {
  const tab = new bootstrap.Tab(document.getElementById('tab-formulario'));
  tab.show();
}

function irParaListagem() {
  const tab = new bootstrap.Tab(document.getElementById('tab-listagem'));
  tab.show();
}

function renderizarTabela(funcionarios) {
  const $tbody = $('#tabela-funcionarios tbody');
  $tbody.empty();
  if (!funcionarios.length) {
    $('#lista-vazia').removeClass('d-none');
    $('#tabela-funcionarios').addClass('d-none');
    return;
  }
  $('#lista-vazia').addClass('d-none');
  $('#tabela-funcionarios').removeClass('d-none');

  funcionarios.forEach((f) => {
    const expediente = `${f.horaInicioExpediente} – ${f.horaFimExpediente}`;
    const demissao = f.dataDemissao ? formatarDataExibicao(f.dataDemissao) : 'Ativo';
    const $tr = $(`
      <tr data-id="${f.id}">
        <td>${$('<span>').text(f.nome).html()}</td>
        <td>${formatarDataExibicao(f.dataAdmissao)}</td>
        <td>${demissao}</td>
        <td>${expediente}</td>
        <td>${$('<span>').text(f.periodicidadeFechamento).html()}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-outline-primary btn-editar">Editar</button>
          <button type="button" class="btn btn-sm btn-outline-danger btn-excluir">Excluir</button>
        </td>
      </tr>
    `);
    $tbody.append($tr);
  });
}

function carregarListagem() {
  return $.ajax({ url: '/api/funcionarios', method: 'GET' })
    .done((res) => {
      if (res.sucesso) {
        renderizarTabela(res.dados);
      }
    })
    .fail((xhr) => {
      const msg = xhr.responseJSON?.mensagem || 'Não foi possível carregar a listagem.';
      exibirAlerta('danger', msg);
    });
}

function preencherFormulario(funcionario) {
  $('#funcionario-id').val(funcionario.id);
  $('#nome').val(funcionario.nome);
  $('#dataAdmissao').val(funcionario.dataAdmissao);
  $('#dataDemissao').val(funcionario.dataDemissao || '');
  $('#horaInicioExpediente').val(funcionario.horaInicioExpediente);
  $('#horaFimExpediente').val(funcionario.horaFimExpediente);
  $('#periodicidadeFechamento').val(funcionario.periodicidadeFechamento);
  $('#form-titulo').text('Editar funcionário');
  atualizarCalculosAutomaticos();
  irParaFormulario();
}

$(function () {
  atualizarCalculosAutomaticos();
  carregarListagem();

  $('#nome').on('input', function () {
    const limpo = bloquearDigitosNoNome($(this).val());
    if ($(this).val() !== limpo) {
      $(this).val(limpo);
    }
  });

  $('#dataAdmissao, #dataDemissao, #horaInicioExpediente, #horaFimExpediente').on(
    'input change',
    atualizarCalculosAutomaticos
  );

  $('#btn-novo-funcionario').on('click', () => {
    resetFormulario();
    irParaFormulario();
  });

  $('#btn-cancelar-edicao').on('click', () => {
    resetFormulario();
    irParaListagem();
  });

  $('#form-funcionario').on('submit', (e) => {
    e.preventDefault();
    limparAlertas();
    const { valido, erros } = validarFormularioCliente();
    if (!valido) {
      exibirAlerta('warning', erros);
      return;
    }
    payloadPendente = coletarPayload();
    const editando = Boolean($('#funcionario-id').val());
    $('#modal-salvar-titulo').text(
      editando ? 'Confirmar alterações' : 'Confirmar cadastro'
    );
    $('#modal-salvar-resumo').html(montarResumoModal(payloadPendente));
    modalSalvar.show();
  });

  $('#btn-confirmar-salvar').on('click', () => {
    if (!payloadPendente) return;
    const id = $('#funcionario-id').val();
    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `/api/funcionarios/${id}` : '/api/funcionarios';
    $('#btn-confirmar-salvar').prop('disabled', true);
    $.ajax({ url, method: metodo, contentType: 'application/json', data: JSON.stringify(payloadPendente) })
      .done(() => {
        modalSalvar.hide();
        payloadPendente = null;
        resetFormulario();
        exibirAlerta('success', id ? 'Funcionário atualizado com sucesso.' : 'Funcionário cadastrado com sucesso.');
        carregarListagem();
        irParaListagem();
      })
      .fail((xhr) => {
        const erros = xhr.responseJSON?.erros || [xhr.responseJSON?.mensagem || 'Erro ao salvar.'];
        exibirAlerta('danger', erros);
      })
      .always(() => {
        $('#btn-confirmar-salvar').prop('disabled', false);
      });
  });

  $('#tabela-funcionarios').on('click', '.btn-editar', function () {
    limparAlertas();
    const id = $(this).closest('tr').data('id');
    $.get(`/api/funcionarios/${id}`)
      .done((res) => {
        if (res.sucesso) preencherFormulario(res.dados);
      })
      .fail(() => exibirAlerta('danger', 'Não foi possível carregar o funcionário para edição.'));
  });

  $('#tabela-funcionarios').on('click', '.btn-excluir', function () {
    limparAlertas();
    const $tr = $(this).closest('tr');
    const id = $tr.data('id');
    const nome = $tr.find('td').first().text();
    idExclusaoPendente = id;
    $('#modal-excluir-texto').text(
      `O funcionário "${nome}" será excluído permanentemente. Deseja realmente prosseguir?`
    );
    modalExcluir.show();
  });

  $('#btn-confirmar-excluir').on('click', () => {
    if (!idExclusaoPendente) return;
    $('#btn-confirmar-excluir').prop('disabled', true);
    $.ajax({ url: `/api/funcionarios/${idExclusaoPendente}`, method: 'DELETE' })
      .done(() => {
        modalExcluir.hide();
        idExclusaoPendente = null;
        exibirAlerta('success', 'Funcionário excluído com sucesso.');
        carregarListagem();
      })
      .fail((xhr) => {
        exibirAlerta('danger', xhr.responseJSON?.mensagem || 'Erro ao excluir funcionário.');
      })
      .always(() => {
        $('#btn-confirmar-excluir').prop('disabled', false);
      });
  });
});