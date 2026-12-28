const {
  calcularDiasTrabalhados,
  calcularHorasPorDia,
} = require('../src/utils/calculos');

describe('Cálculos com Moment.js', () => {
  describe('calcularDiasTrabalhados', () => {
    it('retorna null sem data de demissão', () => {
      expect(calcularDiasTrabalhados('2024-01-10', null)).toBeNull();
      expect(calcularDiasTrabalhados('2024-01-10', '')).toBeNull();
    });

    it('conta dias de forma inclusiva no período', () => {
      expect(calcularDiasTrabalhados('2024-01-01', '2024-01-01')).toBe(1);
      expect(calcularDiasTrabalhados('2024-01-01', '2024-01-10')).toBe(10);
    });

    it('retorna null se demissão for anterior à admissão', () => {
      expect(calcularDiasTrabalhados('2024-02-01', '2024-01-01')).toBeNull();
    });
  });

  describe('calcularHorasPorDia', () => {
    it('calcula horas e minutos em texto legível', () => {
      const r = calcularHorasPorDia('08:00', '17:30');
      expect(r.minutos).toBe(570);
      expect(r.texto).toBe('9 horas e 30 minutos');
    });

    it('permite início e fim iguais (zero minutos)', () => {
      const r = calcularHorasPorDia('09:00', '09:00');
      expect(r.texto).toBe('0 minutos');
    });

    it('retorna null se fim for anterior ao início', () => {
      expect(calcularHorasPorDia('18:00', '08:00')).toBeNull();
    });
  });
});