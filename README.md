# Red Social de Grafos con OrientDB

Aplicación web que implementa un motor de recomendaciones usando bases de datos de grafos (OrientDB) para sugerir "amigos de amigos".

## 📁 Estructura del Proyecto

```
nodegraph/
├── config/
│   └── database.js          # Configuración y conexión a OrientDB
├── controllers/
│   └── usuarioController.js # Lógica de negocio (crear usuarios, relaciones, recomendaciones)
├── routes/
│   └── usuarios.js          # Definición de rutas de la API
├── index.html               # Frontend con Vue.js
├── styles.css               # Estilos de la aplicación
├── server.js                # Punto de entrada del servidor Express
└── package.json             # Dependencias del proyecto
```

## 🚀 Requisitos Previos

- **Node.js** v14 o superior
- **OrientDB** v3.x
- **npm** o **yarn**

## 📦 Instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar OrientDB:**
   - Asegurarse de que OrientDB esté corriendo en `localhost:2424`
   - Crea una base de datos llamada `nodegraph`

3. **Variables de entorno (opcional):**
   ```bash
   # PowerShell
   $env:ORIENTDB_ROOT_PASSWORD = "tu_password"
   $env:ORIENTDB_DB_NAME = "nodegraph"
   $env:ORIENTDB_DB_USER = "root"
   $env:ORIENTDB_DB_PASSWORD = "tu_password"
   ```

## ▶️ Ejecución

1. **Iniciar OrientDB:**
   ```bash
   cd ruta\a\orientdb\bin
   .\server.bat
   ```

2. **Iniciar el servidor Node.js:**
   ```bash
   npm start
   ```

3. **Abrir la aplicación:**
   - Abre `index.html` en tu navegador


## 🎯 Funcionalidades

- ✅ Crear usuarios (nodos/vértices)
- ✅ Crear relaciones de seguimiento (aristas)
- ✅ Motor de recomendación de "amigos de amigos"
- ✅ Interfaz web interactiva con Vue.js
- ✅ Arquitectura modular (MVC)

## 🏗️ Arquitectura

- **Backend:** Express.js + OrientJS
- **Frontend:** Vue.js 3 + Vanilla CSS
- **Base de Datos:** OrientDB (Grafo)

## 📝 Ejemplo de Uso

1. Crear usuarios: Daniel, Mayra, Gael, Isabel, Elisa
2. Crear relaciones:
   - Daniel → Mayra
   - Daniel → Gael
   - Mayra → Isabel
   - Gael → Elisa
3. Buscar recomendaciones para "Daniel"
4. Resultado: Isabel, Elisa (amigos de sus amigos)

## 🛠️ Tecnologías

- Node.js
- Express.js
- OrientDB
- OrientJS
- Vue.js 3
- CORS

## 📄 Licencia

ISC
