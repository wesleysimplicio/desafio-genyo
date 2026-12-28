const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;

async function connectTestDatabase() {
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  await mongoose.connect(uri);
  return uri;
}

async function disconnectTestDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongo) {
    await mongo.stop();
  }
}

async function clearFuncionarios() {
  const { Funcionario } = require('../../src/models/Funcionario');
  await Funcionario.deleteMany({});
}

module.exports = { connectTestDatabase, disconnectTestDatabase, clearFuncionarios };