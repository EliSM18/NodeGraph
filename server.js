const express = require('express');
const cors = require('cors');
const path = require('path');
const { initSchema, connectDB } = require('./config/database');
const usuariosRoutes = require('./routes/usuarios');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Servir archivos estáticos (HTML, CSS, JS)
app.use(express.static(path.join(__dirname)));

// Rutas de la API
app.use('/', usuariosRoutes);

// Iniciar servidor
const PORT = 3000;
(async () => {
   try {
      await connectDB();
      await initSchema();
      app.listen(PORT, () => {
         console.log(`Servidor Node.js corriendo en http://localhost:${PORT}`);
         console.log(`Interfaz web disponible en http://localhost:${PORT}/index.html`);
      });
   } catch (error) {
      console.error('Error iniciando servidor:', error);
      process.exit(1);
   }
})();