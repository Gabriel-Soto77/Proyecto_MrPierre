# MR PIERRE PREMIUM – Sistema Web de Gestión de Ventas

Hecho con **HTML5, Bootstrap 5.3, Bootstrap Icons, CSS y JavaScript**. Base de datos **MySQL (MR_PIERRE)**.

## Abrir el sistema
- Doble clic en `index.html` (funciona sin servidor), o copiar la carpeta a `C:\xampp\htdocs\mrpierre` y abrir `http://localhost/mrpierre/`.
- `carta.html` es la página pública con la carta.

## Usuarios
| Usuario | Contraseña | Rol | Módulos |
|---|---|---|---|
| admin | admin123 | Administrador | Todos |
| mesero | mesero123 | Mesero | Panel, Productos (consulta), Clientes, Ventas |
| cocinero | cocinero123 | Cocinero | Panel, Productos (Disponible/Agotado) |

## Base de datos
- `database/mr_pierre.sql`: crea la base MR_PIERRE con sus 8 tablas, llaves y datos iniciales.
- `database/datos_prueba.sql`: ventas de ejemplo.
- Para conectar con PHP: ver `docs/CONEXION_PHP.md`. Mientras tanto el sistema guarda en el navegador (modo `local`).
  Para volver a los datos iniciales: en la consola del navegador escribir `Datos.reiniciar()` y recargar.

## Estructura
```
mrpierre/
├── index.html            Inicio de sesión
├── panel.html            Panel principal
├── productos.html  clientes.html  proveedores.html
├── empleados.html  ventas.html    reportes.html
├── carta.html            Página web pública
├── assets/
│   ├── vendor/           Bootstrap 5.3 y Bootstrap Icons (sin internet)
│   ├── css/              estilos.css, carta.css
│   └── js/               config.js (conexión), datos.js (capa de datos), sesion.js (roles),
│                         plantilla.js (menú), util.js + un archivo por módulo
├── database/             mr_pierre.sql, datos_prueba.sql
└── docs/                 CONEXION_PHP.md
```
