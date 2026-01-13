const { db } = require('../config/database');

// Crear usuario (vértice)
async function crearUsuario(req, res) {
   try {
      const { nombre, edad } = req.body;
      
      const database = db();
      if (!database) {
         return res.status(500).json({ error: 'Base de datos no disponible' });
      }

      const query = `CREATE VERTEX Persona SET nombre = ?, edad = ?`;
      
      const resultado = await database.query(query, {
         params: [nombre, edad]
      });
      res.status(201).json({ mensaje: `Usuario ${nombre} creado`, data: resultado });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
}

// Modificar usuario (actualizar propiedades del vértice)
async function modificarUsuario(req, res) {
   try {
      const { nombre } = req.params;
      const { nuevoNombre, edad } = req.body;

      const database = db();
      if (!database) {
         return res.status(500).json({ error: 'Base de datos no disponible' });
      }

      // Construir el SET dinámicamente según los campos proporcionados
      let updates = [];
      let params = [];
      
      if (nuevoNombre) {
         updates.push(`nombre = ?`);
         params.push(nuevoNombre);
      }
      if (edad !== undefined) {
         updates.push(`edad = ?`);
         params.push(edad);
      }

      if (updates.length === 0) {
         return res.status(400).json({ error: 'No se proporcionaron campos para actualizar' });
      }

      params.push(nombre); // Para el WHERE
      const query = `UPDATE Persona SET ${updates.join(', ')} WHERE nombre = ?`;
      
      const resultado = await database.query(query, {
         params: params
      });
      
      if (resultado === 0) {
         return res.status(404).json({ error: `Usuario ${nombre} no encontrado` });
      }

      res.json({ 
         mensaje: `Usuario ${nombre} actualizado correctamente`,
         modificaciones: { nuevoNombre, edad }
      });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
}

// Eliminar usuario (borrar vértice y todas sus aristas)
async function eliminarUsuario(req, res) {
   try {
      const { nombre } = req.params;

      const database = db();
      if (!database) {
         return res.status(500).json({ error: 'Base de datos no disponible' });
      }

      // Verificar que el usuario existe
      const usuarioExiste = await database.query(`SELECT FROM Persona WHERE nombre = ?`, {
         params: [nombre]
      });
      if (usuarioExiste.length === 0) {
         return res.status(404).json({ error: `Usuario ${nombre} no encontrado` });
      }

      // Eliminar el vértice (esto elimina automáticamente las aristas conectadas)
      const query = `DELETE VERTEX Persona WHERE nombre = ?`;
      
      await database.query(query, {
         params: [nombre]
      });

      res.json({ mensaje: `Usuario ${nombre} eliminado correctamente` });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
}

// Crear relación de seguimiento (arista)
async function crearRelacion(req, res) {
   try {
      const { nombre_origen, nombre_destino } = req.body;

      const database = db();
      if (!database) {
         return res.status(500).json({ error: 'Base de datos no disponible' });
      }

      const query = `
         CREATE EDGE Sigue_A 
         FROM (SELECT FROM Persona WHERE nombre = ?)
         TO (SELECT FROM Persona WHERE nombre = ?)
         SET fecha = sysdate()
      `;

      await database.query(query, {
         params: [nombre_origen, nombre_destino]
      });
      res.json({ mensaje: `${nombre_origen} ahora sigue a ${nombre_destino}` });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
}

// Obtener recomendaciones (amigos de amigos)
async function obtenerRecomendaciones(req, res) {
   try {
      const usuario = req.params.nombre;

      const database = db();
      if (!database) {
         return res.status(500).json({ error: 'Base de datos no disponible' });
      }
      
      // Primero verificamos que el usuario exista
      const usuarioExiste = await database.query(`SELECT FROM Persona WHERE nombre = ?`, {
         params: [usuario]
      });
      if (usuarioExiste.length === 0) {
         return res.json({ usuario, recomendaciones: [], mensaje: 'Usuario no encontrado' });
      }

      // 1. Obtener nombres de personas que el usuario sigue directamente
      const siguiendo = await database.query(`
         SELECT out('Sigue_A').nombre as nombres
         FROM Persona 
         WHERE nombre = ?
      `, {
         params: [usuario]
      });
      
      const nombresQueYaSigue = siguiendo.length > 0 && siguiendo[0].nombres 
         ? siguiendo[0].nombres 
         : [];

      console.log(`${usuario} sigue a:`, nombresQueYaSigue);

      // 2. Obtener amigos de amigos (2 saltos)
      const amigosDeAmigos = await database.query(`
         SELECT out('Sigue_A').out('Sigue_A').nombre as nombres
         FROM Persona 
         WHERE nombre = ?
      `, {
         params: [usuario]
      });

      console.log('Amigos de amigos (raw):', amigosDeAmigos);

      // 3. Procesar resultados: aplanar, filtrar nulls, duplicados y excluir ya seguidos
      let recomendaciones = [];
      if (amigosDeAmigos.length > 0 && amigosDeAmigos[0].nombres) {
         const todosLosNombres = Array.isArray(amigosDeAmigos[0].nombres) 
            ? amigosDeAmigos[0].nombres 
            : [amigosDeAmigos[0].nombres];
         
         recomendaciones = [...new Set(todosLosNombres)]
            .filter(n => n != null && n !== usuario && !nombresQueYaSigue.includes(n));
      }

      console.log('Recomendaciones finales:', recomendaciones);

      res.json({ 
         usuario: usuario, 
         recomendaciones 
      });

   } catch (error) {
      console.error('Error en recomendaciones:', error);
      res.status(500).json({ error: error.message });
   }
}

module.exports = {
   crearUsuario,
   modificarUsuario,
   eliminarUsuario,
   crearRelacion,
   obtenerRecomendaciones,
   crearRelacion,
   obtenerRecomendaciones
};
