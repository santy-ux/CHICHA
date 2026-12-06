# FoodAdmin - Equipo CHICHA

Aplicación web administrativa para una plataforma de domicilios de comida.
Consume una API REST real con **Fetch API** y **Axios**, hecha solo con
HTML, CSS y JavaScript puro (sin frameworks).

## Integrantes

- Santy: rama `santy`
- (agregar los demás integrantes y sus ramas)

## Tecnologías

- HTML5, CSS3 y JavaScript puro
- Fetch API y Axios (por CDN)
- Bootstrap 5 y Bootstrap Icons (por CDN)
- Git y GitHub (Git Flow)

## API que se consume

Repositorio: https://github.com/yeison-bf/api_react_native

- URL base que usa el frontend: `http://localhost:3001/api`
- Documentación Swagger: http://localhost:3001/api/docs
- La URL base se cambia en un solo lugar: `assets/js/config/api.js`

La API no se modifica ni se copia dentro de este proyecto.

## Cómo ejecutar el proyecto

Se necesitan dos terminales, una para la API y otra para el frontend.

### 1. Encender la API

```bash
git clone https://github.com/yeison-bf/api_react_native.git
cd api_react_native
npm install
cp .env.example .env     # llenar los datos (MongoDB, JWT_SECRET, ADMIN_PASSWORD)
npm run seed             # solo la primera vez, crea el admin y datos de ejemplo
npm run dev              # queda en http://localhost:3001
```

### 2. Encender el frontend

```bash
git clone https://github.com/santy-ux/CHICHA.git
cd CHICHA
npm run dev              # queda en http://localhost:5500
```

### 3. Iniciar sesión

- Correo: `admin@fooddelivery.com`
- Contraseña: la que está en `ADMIN_PASSWORD` del `.env` de la API

## Módulos

| Módulo | Qué se puede hacer |
|---|---|
| Login y perfil | Iniciar sesión, guardar el token JWT, consultar el perfil, cerrar sesión |
| Dashboard | Indicadores (productos, categorías, países, usuarios) y accesos rápidos |
| Productos | Listar, ver detalle, crear, editar, eliminar, buscar y filtrar por país y categoría |
| Categorías | Listar, crear, editar, eliminar (avisa si tiene productos) |
| Países | Listar, crear, editar, eliminar, ver las categorías de cada país |
| Usuarios | Listar, crear, editar, eliminar y asignar rol |
| Roles | Se consultan y se usan en el formulario de usuarios |

## Dónde se usa Fetch y dónde Axios

| Archivo | Tecnología | Peticiones |
|---|---|---|
| `services/authService.js` (login) | Fetch | POST `/auth/login` |
| `services/authService.js` (perfil) | Axios | GET `/auth/profile` |
| `modules/dashboard.js` | Axios + `Promise.all` | GET productos, categorías, países, usuarios |
| `services/categoryService.js` | Fetch | GET, GET por id, POST, PUT, DELETE |
| `services/countryService.js` | Axios | GET, GET por id, GET categorías del país, POST, PUT, DELETE |
| `services/productService.js` | Fetch | GET con filtros, GET por id, POST, PUT, DELETE |
| `services/userService.js` | Axios | GET, GET por id, POST, PUT, DELETE |
| `services/roleService.js` | Fetch | GET `/users/roles` |

Otros usos de `Promise.all`: `modules/products.js` (productos, países y
categorías) y `modules/users.js` (usuarios y roles).

## Manejo del token (JWT)

- Al iniciar sesión se guarda el token y los datos del usuario en `localStorage`.
- La contraseña nunca se guarda.
- En las peticiones protegidas el token va en el header
  `Authorization: Bearer <token>` (`cabeceras()` para Fetch y `cabeceraAxios()` para Axios).
- Si la API responde 401 se cierra la sesión y se vuelve al login.

## Estados de la interfaz

- Indicador de carga en cada petición
- Mensaje cuando no hay registros
- Avisos de éxito y de error
- Validación de formularios antes de enviar
- Confirmación antes de eliminar
- Manejo de errores HTTP (400, 401, 403, 404, 409) y de conexión
- Las tablas se actualizan sin recargar la página
- Diseño responsive (escritorio, tablet y celular)

## Estructura del proyecto

```
CHICHA/
├── index.html
├── package.json
├── assets/
│   ├── css/
│   │   ├── styles.css
│   │   └── responsive.css
│   ├── js/
│   │   ├── config/api.js
│   │   ├── services/    (authService, categoryService, countryService, productService, userService, roleService)
│   │   ├── modules/     (auth, dashboard, categories, countries, products, roles, users)
│   │   ├── components/  (sidebar, navbar, notifications)
│   │   └── app.js
│   └── images/
└── README.md
```

## Flujo de trabajo con Git (Git Flow)

- `main`: versión estable y entregable
- `develop`: integración de funcionalidades terminadas
- `feature/auth`: autenticación y dashboard
- `feature/products`: módulo de productos
- `feature/categories`: módulo de categorías
- `feature/countries`: módulo de países
- `feature/users-roles`: usuarios y roles
- `release/1.0.0`: validación de la versión final (etiqueta `v1.0.0`)

Cada funcionalidad se desarrolla en su rama y entra a `develop` con un Pull Request.
