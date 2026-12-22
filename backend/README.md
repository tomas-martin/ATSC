# ATSC Backend - Configuración de MySQL 8

Este proyecto utiliza **Node.js + Express** para gestionar la interacción entre el frontend y la base de datos MySQL 8.

## Pasos para iniciar:

### 1. Servidor MySQL
- Asegúrate de tener instalado MySQL 8.
- Importa el archivo `ATSC_Base.sql` en tu servidor.
- El archivo ya contiene la creación de la base de datos `atsc`.

### 2. Configuración de Entorno
- Abre el archivo `.env` en la carpeta `backend/`.
- Configura las credenciales correctas:
  - `DB_USER`: Tu usuario de MySQL.
  - `DB_PASSWORD`: Tu contraseña de MySQL.
  - `DB_HOST`: Probablemente `localhost` o la IP de tu servidor.
  - `DB_NAME`: Por defecto `atsc`.

### 3. Instalación y Ejecución
- Navega a la carpeta `backend/` si no estás en ella.
- Ejecuta:
  ```bash
  npm install
  ```
- Para iniciar el servidor de desarrollo:
  ```bash
  npm run dev
  ```

## Métodos de Interacción (API)

Ya hemos configurado las rutas básicas para la tabla `USUARIO`:

| Método   | Ruta              | Descripción                  |
|----------|-------------------|------------------------------|
| `GET`    | `/api/users`      | Lista todos los usuarios.    |
| `GET`    | `/api/users/:id`  | Obtiene un usuario por ID.   |
| `POST`   | `/api/users`      | Crea un nuevo usuario.       |
| `PUT`    | `/api/users/:id`  | Actualiza un usuario.        |
| `DELETE` | `/api/users/:id`  | Elimina un usuario por ID.   |

## Prueba de Conexión
Puedes verificar si la conexión funciona correctamente ejecutando el script de test:
```bash
node test_db.js
```

---
*Hecho por Antigravity*
