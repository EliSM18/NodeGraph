const { db } = require('../config/database');

// Crear usuario (vértice)
async function crearUsuario(req, res) {
   try {
      const { nombre, edad } = req.body;
      
      const query = `CREATE VERTEX Persona SET nombre = '${nombre}', edad = ${edad}`;
      
      const resultado = await db.query(query);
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

      // Construir el SET dinámicamente según los campos proporcionados
      let updates = [];
      if (nuevoNombre) updates.push(`nombre = '${nuevoNombre}'`);
      if (edad !== undefined) updates.push(`edad = ${edad}`);

      if (updates.length === 0) {
         return res.status(400).json({ error: 'No se proporcionaron campos para actualizar' });
      }

      const query = `UPDATE Persona SET ${updates.join(', ')} WHERE nombre = '${nombre}'`;
      
      const resultado = await db.query(query);
      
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

      // Verificar que el usuario existe
      const usuarioExiste = await db.query(`SELECT FROM Persona WHERE nombre = '${nombre}'`);
      if (usuarioExiste.length === 0) {
         return res.status(404).json({ error: `Usuario ${nombre} no encontrado` });
      }

      // Eliminar el vértice (esto elimina automáticamente las aristas conectadas)
      const query = `DELETE VERTEX Persona WHERE nombre = '${nombre}'`;
      
      await db.query(query);

      res.json({ mensaje: `Usuario ${nombre} eliminado correctamente` });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
}

// Crear relación de seguimiento (arista)
async function crearRelacion(req, res) {
   try {
      const { nombre_origen, nombre_destino } = req.body;

      const query = `
         CREATE EDGE Sigue_A 
         FROM (SELECT FROM Persona WHERE nombre = '${nombre_origen}')
         TO (SELECT FROM Persona WHERE nombre = '${nombre_destino}')
         SET fecha = sysdate()
      `;

      await db.query(query);
      res.json({ mensaje: `${nombre_origen} ahora sigue a ${nombre_destino}` });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
}

// Obtener recomendaciones (amigos de amigos)
async function obtenerRecomendaciones(req, res) {
   try {
      const usuario = req.params.nombre;
      
      // Primero verificamos que el usuario exista
      const usuarioExiste = await db.query(`SELECT FROM Persona WHERE nombre = '${usuario}'`);
      if (usuarioExiste.length === 0) {
         return res.json({ usuario, recomendaciones: [], mensaje: 'Usuario no encontrado' });
      }

      // 1. Obtener nombres de personas que el usuario sigue directamente
      const siguiendo = await db.query(`
         SELECT out('Sigue_A').nombre as nombres
         FROM Persona 
         WHERE nombre = '${usuario}'
      `);
      
      const nombresQueYaSigue = siguiendo.length > 0 && siguiendo[0].nombres 
         ? siguiendo[0].nombres 
         : [];

      console.log(`${usuario} sigue a:`, nombresQueYaSigue);

      // 2. Obtener amigos de amigos (2 saltos)
      const amigosDeAmigos = await db.query(`
         SELECT out('Sigue_A').out('Sigue_A').nombre as nombres
         FROM Persona 
         WHERE nombre = '${usuario}'
      `);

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
   obtenerRecomendaciones
};
