# Estructura de carpetas

El proyecto es un monorepo MERN en JavaScript: el frontend (`client/`) y el backend (`api/`) son paquetes independientes, cada uno con su propio `package.json`. En la raíz van además las herramientas de eslint, prettier y husky compartidas + la documentación.

```text
ecommerce-hermanosj/
├── client/                         # Frontend: React 19 + Vite (ESM, JSX)
│   ├── index.html                  # Punto de entrada de Vite
│   ├── vite.config.js
│   ├── public/
│   │   └── images/                 # Imágenes de productos (se sirven en /images/...)
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                 # Estado global (p. ej. carrito) y vistas
│       ├── assets/                 # Imágenes de la interfaz (logo, banner), se importan
│       ├── components/             # Componentes (Navbar, ProductCard, ProtectedRoute, ...)
│       ├── hooks/                  # Hooks propios (useGetAutenticado.js, useRequestAutenticado.js)
│       ├── context/                # Contextos de React (AuthContext.js, AuthProvider.jsx)
│       ├── pages/                  # Una página por ruta (LoginPage.jsx, ProfilePage.jsx, MyOrdersPage.jsx, ...)
│       └── css/                    # Estilos, un archivo por componente
├── api/                            # Backend: Express 5
│   ├── server.js                   # Entrada: middlewares y montaje de rutas
│   ├── .env.example                # Variables de entorno (nunca commitear .env)
│   ├── requests/                   # Requests de ejemplo para probar la API
│   ├── data/                       # Archivos con datos (productos, ...)
│   └── src/
│       ├── models/                 # Modelos de Mongoose (Product.js, User.js)
│       ├── routes/                 # Endpoints y su lógica (health.routes.js, auth.routes.js, ...)
│       └── middlewares/            # Middlewares propios (logger.middleware.js, auth.middleware.js, ...)
├── docs/
│   ├── consigna-parte-1.md
│   ├── consigna-parte-2.md
│   ├── consigna-parte-3.md
│   ├── manual-marca.md
│   └── estructura-carpetas.md
├── eslint.config.js                # Única config de ESLint (para client/ y api/)
├── .prettierrc                     # Formato compartido
├── .husky/                         # Hooks de git
├── AGENTS.md
└── README.md
```

## Convenciones

### Generales

- Los archivos de **lógica** se nombran como `nombre-archivo.tipo.js`, con minúsculas y guiones (ej.: `health.routes.js`, `logger.middleware.js`).
- Los componentes de React son la excepción: usan `PascalCase` y extensión `.jsx` (ej.: `ProductCard.jsx`).
- Todo el código en JavaScript, sin TypeScript. `client/` usa ESM; `api/` usa CommonJS (`require`).
- Texto de la interfaz y documentación en español.

### Frontend (`client/`)

- Los componentes nuevos van en `client/src/components/`.
- El CSS de cada componente va en `client/src/css/`, en un archivo propio (ej.: `ProductCard.css`).
- Las imágenes de productos van en `client/public/images/`. La API guarda su ruta como `/images/nombre.png` y se usa tal cual en `<img src>`. Las imágenes de la interfaz (logo, banner) van en `client/src/assets/` y se importan desde el componente.
- El estado compartido del carrito vive en `App.jsx` y se pasa a los componentes por props.
- La sesión del usuario vive en un contexto de React en `client/src/context/`: `AuthContext.js` define el contexto y el hook `useAuth()`, y `AuthProvider.jsx` es el componente que lo provee (se separan para cumplir la regla `react-refresh` de ESLint). `AuthProvider` envuelve la app en `main.jsx`.
- Las páginas que requieren sesión se envuelven con `<ProtectedRoute>`, que redirige a `/login`.
- Las páginas que piden datos protegidos usan el hook `useGetAutenticado` (`client/src/hooks/`), que envía `Authorization: Bearer <token>` y ante un 401 cierra la sesión y redirige a `/login`.
- Las acciones que escriben datos protegidos (crear, editar y eliminar productos) usan `useRequestAutenticado`, con el mismo manejo del 401. Las rutas `/admin/...` van dentro de `<ProtectedRoute>` y sus botones solo se muestran con sesión (no hay roles: cualquier usuario logueado puede administrar productos).
- El CSS de login y registro está compartido en `client/src/css/auth.css`.

### Backend (`api/`)

- Las rutas nuevas van en `api/src/routes/`, cada una en su propio archivo, y se montan en `server.js`.
- Cada route define el endpoint y contiene su lógica: lee los datos y arma la respuesta. No se usan controllers porque los endpoints son chicos.
- Los datos van en `api/data/`, como archivos `.js` con arrays de objetos, y las rutas los importan directamente.
- Los middlewares propios van en `api/src/middlewares/` y se registran en `server.js` antes de las rutas. La excepción son los de manejo de errores (`not-found.middleware.js` y `error.middleware.js`), que se registran después de las rutas.
- Los modelos de Mongoose van en `api/src/models/`, uno por archivo y en `PascalCase` (ej.: `User.js`).
- Para proteger un endpoint se agrega `auth.middleware.js` en la ruta (`router.get("/perfil", auth, ...)`): exige `Authorization: Bearer <token>` y deja `req.usuario = { id, nombre, email }`.
- Las rutas que necesitan cortar con un error lo lanzan (o lo pasan con `next(error)`) y el manejador centralizado responde en JSON: si el error trae `status` menor a 500 se usa ese código y su mensaje; si no, 500 con un mensaje genérico.
