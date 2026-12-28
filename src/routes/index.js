const express = require('express');
const funcionarioRoutes = require('./funcionarioRoutes');

const router = express.Router();

router.use('/funcionarios', funcionarioRoutes);

module.exports = router;