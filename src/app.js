const path = require('path');
const express = require('express');
const apiRoutes = require('./routes');

function createApp() {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use('/api', apiRoutes);
  app.use('/api', (req, res) => {
    res.status(404).json({ sucesso: false, mensagem: 'Recurso não encontrado.' });
  });

  const publicDir = path.join(__dirname, '..', 'public');
  app.use(express.static(publicDir));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  app.use((err, req, res, next) => {
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(500).json({
      sucesso: false,
      mensagem: 'Erro interno do servidor.',
    });
  });

  return app;
}

module.exports = { createApp };