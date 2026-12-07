# Cómo conectar el sistema a MySQL con PHP

El sistema ya funciona solo (modo `local`). Para que use la base de datos **MR_PIERRE**:

1. En phpMyAdmin importa `database/mr_pierre.sql` (y si quieres `database/datos_prueba.sql`).
2. Crea la carpeta `api/` dentro del proyecto con los archivos PHP de esta tabla.
3. En `assets/js/config.js` cambia `MODO: 'local'` por `MODO: 'php'`.

No se toca ninguna página HTML: todas leen y guardan solo por `assets/js/datos.js`.

## Archivos PHP que deben existir

| Archivo | Tabla |
|---|---|
| `api/login.php` | empleado + rol |
| `api/rol.php` | rol |
| `api/empleado.php` | empleado |
| `api/cliente.php` | cliente |
| `api/proveedor.php` | proveedor |
| `api/categoria.php` | categoria |
| `api/producto.php` | producto |
| `api/venta.php` | venta (+ detalle_venta al guardar) |
| `api/detalle_venta.php` | detalle_venta (solo listar) |

## Qué recibe y qué devuelve cada archivo

Siempre responden JSON con `ok` (true/false). Si hay error: `{ "ok": false, "mensaje": "texto del error" }`.

### `?accion=listar` (GET)
Devuelve todas las filas de la tabla con los mismos nombres de columna de MySQL:
```json
{ "ok": true, "datos": [ { "id_cliente": 1, "nombre": "Cliente varios", "tipo_documento": "DNI", ... } ] }
```
- `empleado.php` solo devuelve los que tienen `estado = 1` y **sin** la columna `contrasena`.
- Fechas como texto `AAAA-MM-DD HH:MM:SS`.

### `?accion=guardar` (POST, cuerpo JSON)
Recibe un objeto con las columnas. Si la llave primaria (`id_cliente`, `id_producto`, ...) es 0 → **INSERT**; si no → **UPDATE** solo de los campos que lleguen.
```json
{ "ok": true, "id": 12 }
```
- `empleado.php`: si llega `contrasena` guardarla con `password_hash()`. Si viene vacía en un UPDATE, no cambiarla.
- Si se repite un campo UNIQUE (DNI, usuario, RUC, documento) → `ok: false` con mensaje.

### `?accion=eliminar` (POST `{ "id": 5 }`)
```json
{ "ok": true }
```
- `cliente.php`: si MySQL devuelve error 1451 (tiene ventas) → `"No se puede eliminar: el cliente tiene ventas registradas"`.
- `empleado.php`: no borrar, hacer `UPDATE empleado SET estado = 0`.
- `venta.php`: `DELETE FROM venta` (el detalle se borra solo por `ON DELETE CASCADE`).

### `api/login.php?accion=ingresar` (POST `{ "usuario": "admin", "contrasena": "admin123" }`)
Buscar el empleado activo por usuario, comprobar con `password_verify()` y devolver:
```json
{ "ok": true, "usuario": { "id": 1, "nombre": "Pierre Ramos", "rol": "Administrador" } }
```

### `api/venta.php?accion=guardar` (POST)
```json
{ "id_venta": 0, "id_cliente": 4, "id_empleado": 2, "medio_pago": "Yape", "modalidad": "Para llevar",
  "tipo_comprobante": "Boleta", "items": [ { "id_producto": 2, "cantidad": 1 }, { "id_producto": 5, "cantidad": 2 } ] }
```
Dentro de una transacción: tomar el precio de cada producto desde la tabla `producto` (no confiar en el navegador),
rechazar productos `Agotado`, insertar/actualizar `venta` con el total y luego insertar las filas de `detalle_venta`.
Responder `{ "ok": true, "id": 260 }`.

## Ejemplo: `api/conexion.php`
```php
<?php
$pdo = new PDO('mysql:host=localhost;dbname=MR_PIERRE;charset=utf8mb4', 'root', '', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
header('Content-Type: application/json; charset=utf-8');
```
