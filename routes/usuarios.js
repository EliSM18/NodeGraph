const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');

// Ruta para crear usuario
router.post('/usuario', usuarioController.crearUsuario);

// Ruta para modificar usuario
router.put('/usuario/:nombre', usuarioController.modificarUsuario);

// Ruta para eliminar usuario
router.delete('/usuario/:nombre', usuarioController.eliminarUsuario);

// Ruta para crear relación de seguimiento
router.post('/seguir', usuarioController.crearRelacion);

// Ruta para obtener recomendaciones
router.get('/recomendaciones/:nombre', usuarioController.obtenerRecomendaciones);

module.exports = router;
