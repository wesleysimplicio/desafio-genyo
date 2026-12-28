const mongoose = require('mongoose');

const PERIODICIDADES = ['Mensal', 'Bimestral', 'Trimestral', 'Semestral', 'Anual'];

const funcionarioSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: true,
      trim: true,
    },
    dataAdmissao: {
      type: Date,
      required: true,
    },
    dataDemissao: {
      type: Date,
      default: null,
    },
    horaInicioExpediente: {
      type: String,
      required: true,
      match: /^\d{2}:\d{2}$/,
    },
    horaFimExpediente: {
      type: String,
      required: true,
      match: /^\d{2}:\d{2}$/,
    },
    periodicidadeFechamento: {
      type: String,
      required: true,
      enum: PERIODICIDADES,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

funcionarioSchema.index({ dataAdmissao: 1 });

module.exports = {
  Funcionario: mongoose.model('Funcionario', funcionarioSchema),
  PERIODICIDADES,
};