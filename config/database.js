const OrientDB = require('orientjs');

// Configuración del servidor OrientDB
const server = OrientDB({
   host:       'localhost',
   port:       2424,
   username:   'root',
   password:   process.env.ORIENTDB_ROOT_PASSWORD || 'lis',
   useToken:   true
});

// Conexión a la base de datos
const db = server.use({
   name:     process.env.ORIENTDB_DB_NAME || 'nodegraph',
   username: process.env.ORIENTDB_DB_USER || 'root',
   password: process.env.ORIENTDB_DB_PASSWORD || 'lis'
});

// Inicialización de esquema (clases y propiedades) si no existen
async function initSchema() {
   try {
      // Crear clases base si no existen
      await db.query("CREATE CLASS Persona IF NOT EXISTS EXTENDS V");
      await db.query("CREATE CLASS Sigue_A IF NOT EXISTS EXTENDS E");

      // Crear propiedades si no existen
      await db.query("CREATE PROPERTY Persona.nombre IF NOT EXISTS STRING");
      await db.query("CREATE PROPERTY Persona.edad IF NOT EXISTS INTEGER");

      // Índice único sobre nombre - solo si no existe
      try {
         await db.query("CREATE INDEX Persona.nombre IF NOT EXISTS UNIQUE");
      } catch (indexError) {
         // El índice ya existe, ignorar
         console.log('Índice Persona.nombre ya existe, continuando...');
      }
      
      console.log("Esquema verificado/creado: Persona, Sigue_A, propiedades e índice.");
   } catch (e) {
      console.error("Error inicializando esquema:", e.message);
   }
}

module.exports = { db, initSchema };
