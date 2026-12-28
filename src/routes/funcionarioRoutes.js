const express = require('express');
const funcionarioController = require('../controllers/funcionarioController');

const router = express.Router();

router.get('/', funcionarioController.listar);
router.get('/:id', funcionarioController.obter);
router.post('/', funcionarioController.criar);
router.put('/:id', funcionarioController.atualizar);
router.delete('/:id', funcionarioController.remover);

module.exports = router;