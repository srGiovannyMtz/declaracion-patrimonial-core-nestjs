# Declaración Patrimonial Core - NestJS

## Descripción del Proyecto

Este proyecto es el backend desarrollado con NestJS que administra toda la lógica del sistema para la presentación de declaraciones patrimoniales en el Ayuntamiento de Tlajomulco de Zúñiga. Su objetivo es facilitar y controlar el flujo de información de las y los servidores públicos, cumpliendo con las normativas de transparencia y rendición de cuentas del municipio.

## Características Principales

- Gestión de usuarios con roles y permisos.
- Registro, actualización y consulta de declaraciones patrimoniales.
- Filtros avanzados y paginación para búsquedas.
- Autenticación JWT y autorización basada en roles/permisos.
- Validación de datos con `class-validator`.
- Documentación interactiva de la API con Swagger.
- Integración con MongoDB usando Mongoose.

## Stack de Tecnologías

- **Node.js** (v18+ recomendado)
- **NestJS** (Framework principal)
- **TypeScript**
- **MongoDB** (Base de datos)
- **Mongoose** (ODM)
- **Passport** (Autenticación)
- **JWT** (Tokens de acceso)
- **Swagger** (Documentación de API)
- **Bcrypt** (Hash de contraseñas)
- **Class-validator** y **class-transformer** (Validación y transformación de DTOs)

## Instalación y Configuración

1. **Clona el repositorio:**
   ```sh
   git clone <URL_DEL_REPOSITORIO>
   cd declaracion-patrimonial-core-nestjs
   ```

2. **Instala las dependencias:**
   ```sh
   npm install
   ```

3. **Configura las variables de entorno:**
   - Crea un archivo `.env` en la raíz del proyecto.
   - Agrega la URL de tu base de datos MongoDB:
     ```
     MONGO_URL_DB=mongodb://localhost:27017/declaracion_patrimonial
     PORT=3001
     ```
   - Ajusta los valores según tu entorno.

4. **Compila y ejecuta el proyecto:**
   - Modo desarrollo:
     ```sh
     npm run start:dev
     ```
   - Modo producción:
     ```sh
     npm run build
     npm run start:prod
     ```

## Acceso al Sistema

- **API Base:** `http://localhost:3001/api`
- **Documentación Swagger:** `http://localhost:3001/api/docs`
- **Autenticación:** 
  - Endpoint de login: `POST /api/auth/login`
  - Requiere correo y contraseña válidos de usuario registrado.

## Estructura del Proyecto

```
.
├── src/
│   ├── _utils/                # Utilidades, enums y configuraciones
│   ├── auth/                  # Módulo de autenticación (JWT, roles, permisos)
│   ├── declaraciones/         # Módulo principal de declaraciones patrimoniales
│   │   ├── dto/               # Data Transfer Objects para validación
│   │   ├── schemas/           # Esquemas de Mongoose para declaraciones
│   ├── usuarios/              # Módulo de gestión de usuarios
│   │   ├── dto/               # DTOs de usuario
│   │   ├── schemas/           # Esquema de usuario
│   ├── app.module.ts          # Módulo raíz de la aplicación
│   ├── main.ts                # Punto de entrada de la aplicación
├── .env                       # Variables de entorno (no versionado)
├── package.json               # Dependencias y scripts
├── tsconfig.json              # Configuración de TypeScript
├── README.md                  # Este archivo
```

## Variables de Entorno

Antes de ejecutar el proyecto, asegúrate de definir las siguientes variables en un archivo `.env` en la raíz del proyecto. Ejemplo:

```env
MONGO_URL_DB="mongodb://localhost:27017/declaracion_v2"
PORT=3001
```

- **MONGO_URL_DB**: URL de conexión a la base de datos MongoDB.
- **PORT**: Puerto en el que se ejecutará la API (por defecto `3001`).

---



> 

