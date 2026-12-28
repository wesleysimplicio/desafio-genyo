const mongoose = require('mongoose');

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Variável de ambiente MONGODB_URI não está definida.');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
}

module.exports = { connectDatabase };