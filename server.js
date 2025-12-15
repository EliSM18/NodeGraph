const express = require('express');
const cors = require('cors');
const path = require('path');
const { initSchema } = require('./config/database');
const usuariosRoutes = require('./routes/usuarios');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Rutas de la API (ANTES de los archivos estáticos)
app.use('/api', usuariosRoutes);

// Servir archivos estáticos (HTML, CSS, JS)
app.use(express.static(path.join(__dirname)));

// Iniciar servidor
const PORT = 3000;
initSchema().then(() => {
   app.listen(PORT, () => {
      console.log(`Servidor Node.js corriendo en http://localhost:${PORT}`);
      console.log(`Interfaz web disponible en http://localhost:${PORT}/index.html`);
   });
});