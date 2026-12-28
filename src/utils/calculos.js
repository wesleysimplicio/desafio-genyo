const moment = require('moment');

moment.locale('pt-br');

const DATE_FORMAT = 'YYYY-MM-DD';
const TIME_FORMAT = 'HH:mm';

/**
 * Total de dias trabalhados (inclusivo: admissão e demissão contam).
 * Retorna null se data de demissão ausente.
 */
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

/**
 * Duração do expediente no mesmo dia, em minutos totais e texto legível.
 */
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
  let texto;
  if (horas === 0 && mins === 0) {
    texto = '0 minutos';
  } else if (horas === 0) {
    texto = `${mins} ${mins === 1 ? 'minuto' : 'minutos'}`;
  } else if (mins === 0) {
    texto = `${horas} ${horas === 1 ? 'hora' : 'horas'}`;
  } else {
    texto = `${horas} ${horas === 1 ? 'hora' : 'horas'} e ${mins} ${mins === 1 ? 'minuto' : 'minutos'}`;
  }
  return { minutos, horas, minutosRestantes: mins, texto };
}

function formatarData(date) {
  if (!date) return null;
  const m = moment(date);
  return m.isValid() ? m.format(DATE_FORMAT) : null;
}

module.exports = {
  calcularDiasTrabalhados,
  calcularHorasPorDia,
  formatarData,
  DATE_FORMAT,
  TIME_FORMAT,
};