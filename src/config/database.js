const mongoose = require('mongoose');

const TENTATIVAS = 10;
const INTERVALO_MS = 2000;

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Variável de ambiente MONGODB_URI não está definida.');
  }
  mongoose.set('strictQuery', true);

  let ultimoErro;
  for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa += 1) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      return;
    } catch (err) {
      ultimoErro = err;
      if (tentativa < TENTATIVAS) {
        await new Promise((resolve) => {
          setTimeout(resolve, INTERVALO_MS);
        });
      }
    }
  }
  throw ultimoErro;
}

module.exports = { connectDatabase };