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
let db = null;

async function connectDB() {
   try {
      db = server.use({
         name:     process.env.ORIENTDB_DB_NAME || 'nodegraph',
         username: process.env.ORIENTDB_DB_USER || 'root',
         password: process.env.ORIENTDB_DB_PASSWORD || 'lis'
      });
      
      // Verificar que la conexión es válida
      const result = await db.query("SELECT 1");
      console.log('✓ Conexión a OrientDB establecida correctamente');
      return true;
   } catch (error) {
      console.error('✗ Error conectando a OrientDB:', error.message);
      process.exit(1);
   }
}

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

module.exports = { db: () => db, initSchema, connectDB };
