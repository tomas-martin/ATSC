# Guia de entorno para trabajar con Frontend y Backend

Esta guia esta pensada para personas que recien empiezan a trabajar con proyectos separados en **frontend** y **backend**.

En este repositorio, actualmente, solo esta el **frontend** con **Vite + React**. El **backend con Express** se entiende como un proyecto aparte, en otra carpeta o en otro repositorio.

## 1. Que necesitas instalar en tu computadora

Antes de levantar cualquier proyecto, instala estas herramientas:

### Obligatorio

- **Node.js**
  - Recomendado: version **LTS**.
  - Incluye `npm`, que es el gestor de paquetes que vamos a usar.
  - Descarga oficial: https://nodejs.org/

- **Git**
  - Sirve para clonar repositorios, traer cambios y subir trabajo.
  - Descarga oficial: https://git-scm.com/

- **Antigravity**
  - Editor recomendado para trabajar con JavaScript y React.
  - Si el equipo usa una distribucion o instalador interno, sigue esa referencia primero.
  - Si no, instala la version indicada por tu equipo antes de empezar.

### Recomendado

- **Postman** o **Insomnia**
  - Muy utiles para probar endpoints del backend.

## 2. Como verificar que quedo todo bien instalado

Abre una terminal y ejecuta:

```bash
node -v
npm -v
git --version
```

Si esos comandos responden con una version, ya tienes lo minimo necesario para empezar.

## 3. Como esta armado este proyecto

La idea general de trabajo es esta:

- **Frontend**: interfaz visual, hecha con React y Vite.
- **Backend**: API, autenticacion, base de datos y logica del servidor, normalmente hecha con Express.

Cuando estan separados, lo usual es tener algo asi:

```text
proyecto/
  frontend/
  backend/
```

En este caso, este repositorio corresponde al **frontend**.

## 4. Dependencias actuales del frontend

Segun el `package.json`, este frontend usa:

### Dependencias principales

- `react` `^19.1.0`
- `react-dom` `^19.1.0`
- `react-router-dom` `^7.7.0`
- `@mui/material` `^7.2.0`
- `@emotion/react` `^11.14.0`
- `@emotion/styled` `^11.14.1`
- `i18next` `^25.3.2`
- `react-i18next` `^15.6.1`
- `i18next-browser-languagedetector` `^8.2.0`
- `lucide-react` `^0.535.0`

### Dependencias de desarrollo

- `vite` `^6.3.5`
- `@vitejs/plugin-react` `^4.4.1`
- `eslint` `^9.25.0`
- `@eslint/js` `^9.25.0`
- `eslint-plugin-react-hooks` `^5.2.0`
- `eslint-plugin-react-refresh` `^0.4.19`
- `globals` `^16.0.0`
- `@types/react` `^19.1.2`
- `@types/react-dom` `^19.1.2`

## 5. Scripts disponibles en este frontend

Estos comandos ya estan definidos:

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

Que hace cada uno:

- `npm run dev`: levanta el frontend en modo desarrollo.
- `npm run build`: genera la version lista para produccion.
- `npm run lint`: revisa errores de estilo y calidad de codigo.
- `npm run preview`: muestra localmente el build generado.

## 6. Como instalar y correr el frontend

Parado en la carpeta del frontend:

```bash
npm install
npm run dev
```

Con eso se descargan las dependencias y luego se levanta el servidor de desarrollo.

Vite normalmente muestra una URL como:

```text
http://localhost:5173
```

## 7. Como crear un proyecto nuevo con Vite

Aunque este repositorio ya existe, a veces vas a necesitar crear otro proyecto desde cero.

Una forma comun de crear un frontend nuevo con Vite y React es:

```bash
npm create vite@latest frontend
cd frontend
npm install
npm run dev
```

Durante la creacion, Vite te va a pedir algunas opciones. Lo normal en este tipo de proyectos es elegir:

- Framework: `React`
- Variant: `JavaScript`

Si prefieres crear el proyecto con los parametros ya definidos, puedes usar:

```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm run dev
```

Despues de eso, ya puedes empezar a instalar paquetes segun lo que necesite el proyecto.

## 8. Que deberia tener un backend con Express

Como el backend no esta en este repositorio, esta seccion sirve como referencia para cuando lo armes o lo recibas aparte.

### Dependencias tipicas de un backend Express

- `express`
- `cors`
- `dotenv`
- `nodemon` (para desarrollo)

### Otras dependencias comunes segun el proyecto

- `mongoose` si usan MongoDB
- `pg` si usan PostgreSQL
- `mysql2` si usan MySQL
- `jsonwebtoken` si usan autenticacion con JWT
- `bcrypt` o `bcryptjs` para contraseñas
- `zod` o `joi` para validaciones

## 9. Como crear un backend basico con Express

Si todavia no existe el backend, una base simple seria:

```bash
mkdir backend
cd backend
npm init -y
npm install express cors dotenv
npm install -D nodemon
```

Luego en `package.json` del backend se suelen agregar scripts como:

```json
"scripts": {
  "dev": "nodemon src/index.js",
  "start": "node src/index.js"
}
```

Y una estructura inicial podria ser:

```text
backend/
  src/
    index.js
  .env
  package.json
```

## 10. Como trabajar con frontend y backend al mismo tiempo

Lo habitual es abrir **dos terminales**:

### Terminal 1: frontend

```bash
cd frontend
npm install
npm run dev
```

### Terminal 2: backend

```bash
cd backend
npm install
npm run dev
```

Asi ambos proyectos quedan corriendo en paralelo.

Ejemplo tipico:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000` o `http://localhost:4000`

## 11. Tips importantes para instalar paquetes

### Instalar una dependencia normal

Usa esto cuando el paquete se usa en tiempo de ejecucion:

```bash
npm install nombre-del-paquete
```

Ejemplos:

```bash
npm install axios
npm install react-router-dom
npm install express
npm install react-router-dom@7.7.0
```

### Instalar una dependencia de desarrollo

Usa esto cuando el paquete se usa solo para ayudarte a desarrollar:

```bash
npm install -D nombre-del-paquete
```

Ejemplos:

```bash
npm install -D vite
npm install -D eslint
npm install -D nodemon
```

### Como saber si un paquete va en `dependencies` o `devDependencies`

- Va en `dependencies` si la app lo necesita para funcionar.
- Va en `devDependencies` si solo sirve para desarrollar, validar o compilar.

## 12. Buenas practicas al instalar paquetes

- Instala solo lo que realmente se va a usar.
- Revisa bien el nombre del paquete antes de instalarlo.
- Si el proyecto ya existe, primero lee el `package.json`.
- No mezcles `npm`, `yarn` y `pnpm` en el mismo proyecto salvo que el equipo lo indique.
- Despues de instalar algo nuevo, prueba que la app siga funcionando.
- Si agregas una libreria importante, deja asentado para que se usa.

## 13. Archivos importantes que debes conocer

### En el frontend

- `package.json`: define scripts y dependencias.
- `package-lock.json`: fija versiones exactas para que el equipo instale lo mismo.
- `vite.config.js`: configuracion de Vite.
- `src/main.jsx`: punto de entrada de la app.
- `src/App.jsx`: componente principal.

## 14. Problemas comunes al empezar

### `npm install` falla

Posibles motivos:

- La version de Node.js es muy vieja.
- Hay errores de red o proxy.
- Estas parado en la carpeta equivocada.

### `npm run dev` no funciona

Revisa:

- Si ejecutaste primero `npm install`.
- Si estas en la carpeta correcta.
- Si el puerto ya esta siendo usado por otra app.

### El frontend no conecta con el backend

Revisa:

- Si el backend esta realmente levantado.
- Si la URL del backend esta bien configurada.
- Si hay problemas de `CORS`.
- Si el endpoint existe y responde.

## 15. Resumen rapido

Para trabajar comodo en un proyecto con Vite + React en el frontend y Express en el backend:

1. Instala `Node.js`, `npm`, `Git` y Antigravity.
2. En cada proyecto ejecuta `npm install`.
3. Levanta cada parte en su propia terminal con `npm run dev`.
4. Revisa `package.json` para entender scripts y dependencias.
5. Si agregas paquetes, hazlo con criterio y prueba todo despues.

## 16. Aclaracion sobre este repositorio

Este repositorio ya viene preparado como base de **frontend con React + Vite** y usa tambien:

- MUI para interfaz
- React Router para navegacion
- i18next para idiomas
- ESLint para calidad de codigo

Si mas adelante se suma el backend al mismo repositorio, esta guia se puede ampliar con:

- variables de entorno
- estructura de carpetas del servidor
- conexion a base de datos
- autenticacion
- consumo de API desde el frontend
