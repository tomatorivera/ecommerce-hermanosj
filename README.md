# Ecommerce Mueblería Hermanos Jota

## Introducción

Este repositorio corresponde al proyecto fullstack del ecommerce para la Mueblería Hermanos Jota, con el stack MERN: MongoDB, Express, React y Node.js.

Es la entrega final del trayecto FullStack del ITBA (Sprints 7 y 8): catálogo con CRUD de productos, registro e inicio de sesión con JWT, carrito global, compra a nombre del usuario, perfil y historial de pedidos, todo desplegado en la nube.

## Deploy

| Parte    | Plataforma | URL                                                                                    |
| -------- | ---------- | -------------------------------------------------------------------------------------- |
| Frontend | Vercel     | [front-ecommerce-hermanosj.vercel.app](https://front-ecommerce-hermanosj.vercel.app)   |
| Backend  | Render     | [back-ecommerce-hermanosj.onrender.com](https://back-ecommerce-hermanosj.onrender.com) |

Para probar el sitio desplegado hay una cuenta de prueba: `prueba@hermanosjota.com` / `prueba123` (la pantalla de login tiene un botón que la completa).

Los dos se despliegan solos con cada push a `main`. La base de datos está en MongoDB Atlas.

Variables de entorno en producción (nunca van en el código):

| Plataforma | Variable       | Valor                                              |
| ---------- | -------------- | -------------------------------------------------- |
| Render     | `MONGODB_URI`  | URI de conexión al cluster de MongoDB Atlas        |
| Render     | `JWT_SECRET`   | Clave larga y aleatoria para firmar los JWT        |
| Vercel     | `VITE_API_URL` | URL pública de la API, por ejemplo `https://…/api` |

Render define `PORT` por su cuenta. El backend está en el plan gratuito de Render, que lo apaga tras 15 minutos sin tráfico: la primera petición después de eso puede tardar alrededor de un minuto.

## Integrantes

Este trabajo es del grupo 5: "Los Simuladores", de la comisión 2 del turno mañana, conformado por:

- [Tomas](https://www.github.com/tomatorivera)
- [Stefania](https://www.github.com/sny22)
- [Gaston](https://www.github.com/Raimondi-Gaston)
- [Karen](https://www.github.com/knsc1603)
- [Emiliano](https://www.github.com/RamirezJoseEmiliano)

## Instalación y ejecución

Requisitos: Node.js 20.19 o superior (o 22.12 o superior) y npm, que es lo que pide Vite, y una base de datos MongoDB (por ejemplo, un cluster de MongoDB Atlas).

1. Clonar el repositorio e instalar las dependencias en la raíz, en `api/` y en `client/`:

   ```bash
   npm install
   npm install --prefix api
   npm install --prefix client
   ```

   El install de la raíz activa los hooks de Husky.

2. Crear `api/.env` a partir de `api/.env.example` con el puerto de la API (el frontend la espera en el 3000), la URI de conexión a MongoDB y la clave para firmar los JWT (sin ella la API no arranca):

   ```bash
   PORT=3000
   MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>/<base>
   JWT_SECRET=<clave larga y aleatoria>
   ```

   Para generar una clave: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

   En el frontend no hace falta `.env`: sin `VITE_API_URL` usa `http://localhost:3000/api` (ver `client/.env.example`).

3. Cargar los productos iniciales de `api/data/productos.js` y un usuario de prueba (`prueba@hermanosjota.com` / `prueba123`). Ojo: el seed borra y vuelve a crear todos los productos.

   ```bash
   cd api && npm run seed
   ```

4. Levantar los dos servidores, cada uno en su terminal:

   ```bash
   cd api && npm run dev      # API en http://localhost:3000 (con --watch; npm run prod sin recarga)
   cd client && npm run dev   # Frontend en http://localhost:5173
   ```

En `api/requests/` hay requests de ejemplo para probar cada endpoint.

## Arquitectura

```
React (Vercel)  ⇄  Express API (Render)  ⇄  MongoDB Atlas
```

Monorepo con dos paquetes independientes, cada uno con su propio `package.json`:

- `client/`: frontend en React 19 con React Router. Pide los datos a la API con `fetch`; la URL base está en `client/src/constants.js` y en producción se toma de la variable de entorno `VITE_API_URL` (ver `client/.env.example`).
- `api/`: backend en Express 5 con MongoDB (Mongoose). Es la carpeta que la consigna llama `/backend`.
- Raíz: herramientas compartidas (ESLint, Prettier, Husky, lint-staged, commitlint) y documentación en `docs/`.

### Autenticación

- **Registro:** `POST /api/auth/registro` hashea la contraseña con bcrypt antes de guardarla. La API nunca devuelve el hash.
- **Login:** `POST /api/auth/login` compara la contraseña con bcrypt y devuelve un JWT firmado con `JWT_SECRET`, que lleva `{ id, nombre, email }` y vence en 1 día.
- **Endpoints protegidos:** `auth.middleware.js` exige `Authorization: Bearer <token>`, verifica el JWT y deja los datos en `req.usuario`. Sin token, o con un token inválido o vencido, responde 401.
- **Front:** `AuthContext` (`useAuth()`) guarda el token y el usuario en `localStorage`, así la sesión sobrevive a una recarga. `<ProtectedRoute>` redirige a `/login` si no hay sesión y, después de iniciar sesión, vuelve a la página de origen. El `Navbar` cambia según haya sesión o no.
- **Carrito:** `CartContext` (`useCart()`) es global y también se guarda en `localStorage`. "Finalizar compra" exige sesión, manda el pedido con el JWT y, si sale bien, vacía el carrito. La API toma el precio y el nombre de la base, no del cliente.

### Endpoints de la API

| Método | Ruta                   | Descripción                                                             |
| ------ | ---------------------- | ----------------------------------------------------------------------- |
| GET    | `/api/ping`            | Chequeo de que la API está levantada                                    |
| GET    | `/api/productos`       | Listado completo de productos                                           |
| GET    | `/api/productos/:id`   | Un producto por id, o 404 si no existe                                  |
| POST   | `/api/productos`       | 🔒 Crea un producto                                                     |
| PUT    | `/api/productos/:id`   | 🔒 Edita un producto                                                    |
| DELETE | `/api/productos/:id`   | 🔒 Elimina un producto                                                  |
| POST   | `/api/contacto`        | Recibe el formulario de contacto (201, o 400 si falta un campo)         |
| POST   | `/api/auth/registro`   | Crea una cuenta (201, 400 si faltan datos, 409 si el email ya existe)   |
| POST   | `/api/auth/login`      | Devuelve `{ token, usuario }`, o 401 si las credenciales no son válidas |
| GET    | `/api/usuarios/perfil` | 🔒 Datos del usuario logueado                                           |
| POST   | `/api/pedidos`         | 🔒 Crea un pedido con `{ items: [{ productoId, cantidad }] }`           |
| GET    | `/api/pedidos/mios`    | 🔒 Pedidos del usuario logueado, del más nuevo al más viejo             |

🔒 Requiere el header `Authorization: Bearer <token>`.

### Rutas del frontend

| Ruta                           | Vista                                     |
| ------------------------------ | ----------------------------------------- |
| `/`                            | Inicio                                    |
| `/productos`                   | Catálogo                                  |
| `/productos/:id`               | Detalle de un producto                    |
| `/contacto`                    | Contacto                                  |
| `/registro`                    | Crear cuenta                              |
| `/login`                       | Iniciar sesión                            |
| `/carrito`                     | Carrito y finalizar compra                |
| `/perfil`                      | 🔒 Datos del usuario                      |
| `/mis-pedidos`                 | 🔒 Historial de pedidos                   |
| `/admin/crear-producto`        | 🔒 Alta de producto                       |
| `/admin/editar-producto/:id`   | 🔒 Edición de producto                    |
| `/admin/eliminar-producto/:id` | 🔒 Confirmación para eliminar un producto |

🔒 Ruta protegida: sin sesión redirige a `/login`.

Las rutas inexistentes responden 404 en JSON y cualquier error no controlado pasa por un manejador centralizado que responde en JSON. Un middleware propio registra el método y la URL de cada petición.

El detalle de carpetas y convenciones está en `docs/estructura-carpetas.md`.

## Cómo trabajamos

- Una rama por issue y Pull Request contra `dev`.
- Commits con [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`…). Los hooks de Husky validan el mensaje, corren lint y Prettier antes de cada commit y el build antes de cada push.

## Documentación (`docs/`)

Leer el archivo que corresponda antes de trabajar en el tema; no hace falta leerlos todos.

- `docs/consigna-parte-1.md`, `docs/consigna-parte-2.md` y `docs/consigna-parte-3.md`: enunciados del trabajo (Sprints 3 y 4, Sprints 5 y 6, y Sprints 7 y 8: objetivos, requisitos técnicos de backend y frontend, entregables). Consultarlos para saber qué hay que construir o si algo cumple lo pedido.
- `docs/estructura-carpetas.md`: estructura del monorepo y convenciones de dónde va cada archivo y cómo se nombra. Consultarlo antes de crear archivos, componentes o rutas nuevas.
- `docs/manual-marca.md`: manual de marca (voz, paleta, tipografía, logo). Consultarlo al escribir textos de la interfaz o tocar estilos y diseño visual.
