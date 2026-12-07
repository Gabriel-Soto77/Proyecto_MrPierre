/* =====================================================================
   CAPA DE DATOS – todas las pantallas leen y guardan SOLO por aquí.
   Así, para conectar MySQL con PHP no se toca ninguna pantalla:
   se cambia CONFIG.MODO a 'php' y se crean los archivos de la API.
   ===================================================================== */
const Datos = (() => {
    const CLAVE = 'mrpierre_bd';
    /* Campos únicos por tabla (como los UNIQUE de MySQL) */
    const UNICOS = { empleado: ['dni', 'usuario'], cliente: ['num_documento'], proveedor: ['ruc'], categoria: ['nombre'], rol: ['nombre'] };
    /* Llave primaria de cada tabla */
    const PK = { rol: 'id_rol', empleado: 'id_empleado', cliente: 'id_cliente', proveedor: 'id_proveedor', categoria: 'id_categoria',
                 producto: 'id_producto', venta: 'id_venta', detalle_venta: 'id_detalle' };

    // ------------------------------------------------------------------ MODO LOCAL
    function bd() {
        let datos = null;
        try { datos = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { datos = null; }
        if (!datos) {
            datos = JSON.parse(JSON.stringify(DATOS_INICIALES));
            moverFechasAHoy(datos);
            localStorage.setItem(CLAVE, JSON.stringify(datos));
        }
        return datos;
    }
    const grabar = (datos) => localStorage.setItem(CLAVE, JSON.stringify(datos));

    /* Las ventas de ejemplo se corren para que la última sea de hoy */
    function moverFechasAHoy(datos) {
        const ultima = datos.venta.reduce((m, v) => (v.fecha > m ? v.fecha : m), '');
        if (!ultima) return;
        const dias = Math.round((new Date(hoyISO()) - new Date(ultima.slice(0, 10))) / 86400000);
        datos.venta.forEach((v) => {
            const f = new Date(v.fecha.replace(' ', 'T'));
            f.setDate(f.getDate() + dias);
            v.fecha = fechaHora(f);
        });
    }
    const dos = (n) => String(n).padStart(2, '0');
    const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`; };
    const fechaHora = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())} ${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;

    const error = (mensaje) => { throw new Error(mensaje); };
    const siguienteId = (filas, pk) => filas.reduce((m, f) => Math.max(m, f[pk]), 0) + 1;

    const local = {
        listar(tabla) {
            const d = bd();
            let filas = d[tabla] || [];
            if (tabla === 'empleado') filas = filas.filter((e) => e.estado == 1);
            return JSON.parse(JSON.stringify(filas));
        },
        guardar(tabla, obj) {
            const d = bd(); const pk = PK[tabla]; const filas = d[tabla];
            const id = Number(obj[pk] || 0);
            for (const campo of UNICOS[tabla] || []) {
                const repetido = filas.find((f) => String(f[campo]).toLowerCase() === String(obj[campo]).toLowerCase() && f[pk] !== id && f.estado !== 0);
                if (repetido) error(`Ya existe un registro con ese ${campo.replace('_', ' ')}`);
            }
            if (id) {
                const i = filas.findIndex((f) => f[pk] === id);
                if (i < 0) error('Registro no encontrado');
                if (tabla === 'empleado' && !obj.contrasena) delete obj.contrasena;
                filas[i] = { ...filas[i], ...obj, [pk]: id };
            } else {
                obj[pk] = siguienteId(filas, pk);
                if (tabla === 'empleado') obj.estado = 1;
                if (tabla === 'cliente') obj.fecha_registro = fechaHora(new Date());
                filas.push(obj);
            }
            grabar(d);
            return obj[pk];
        },
        eliminar(tabla, id) {
            const d = bd(); const pk = PK[tabla]; id = Number(id);
            /* Reglas de integridad (igual que las FOREIGN KEY de MySQL) */
            if (tabla === 'cliente' && d.venta.some((v) => v.id_cliente === id)) error('No se puede eliminar: el cliente tiene ventas registradas');
            if (tabla === 'producto' && d.detalle_venta.some((x) => x.id_producto === id)) error('No se puede eliminar: el producto ya figura en ventas. Márquelo como Agotado.');
            if (tabla === 'categoria' && d.producto.some((p) => p.id_categoria === id)) error('No se puede eliminar: la categoría tiene productos');
            if (tabla === 'empleado') { d.empleado.find((e) => e.id_empleado === id).estado = 0; grabar(d); return; } // baja lógica
            if (tabla === 'venta') d.detalle_venta = d.detalle_venta.filter((x) => x.id_venta !== id);           // ON DELETE CASCADE
            d[tabla] = d[tabla].filter((f) => f[pk] !== id);
            grabar(d);
        },
        login(usuario, contrasena) {
            const e = bd().empleado.find((x) => x.usuario === usuario && x.estado == 1);
            if (!e || e.contrasena !== contrasena) error('Usuario o contraseña incorrectos');
            const rol = bd().rol.find((r) => r.id_rol === e.id_rol).nombre;
            return { id: e.id_empleado, nombre: e.nombres + ' ' + e.apellidos.split(' ')[0], rol };
        },
        guardarVenta(venta, items) {
            const d = bd();
            let total = 0;
            const lineas = items.map((it) => {
                const p = d.producto.find((x) => x.id_producto === Number(it.id_producto));
                if (!p) error('Producto no encontrado');
                if (p.estado === 'Agotado') error(`El producto ${p.nombre} está agotado`);
                const cantidad = Math.max(1, Number(it.cantidad));
                const subtotal = Math.round(p.precio * cantidad * 100) / 100;
                total += subtotal;
                return { id_producto: p.id_producto, cantidad, precio_unitario: p.precio, subtotal };
            });
            let id = Number(venta.id_venta || 0);
            const cab = { id_cliente: Number(venta.id_cliente), modalidad: venta.modalidad, medio_pago: venta.medio_pago,
                          tipo_comprobante: venta.tipo_comprobante, total: Math.round(total * 100) / 100 };
            if (id) {
                Object.assign(d.venta.find((v) => v.id_venta === id), cab);
                d.detalle_venta = d.detalle_venta.filter((x) => x.id_venta !== id);
            } else {
                id = siguienteId(d.venta, 'id_venta');
                d.venta.push({ id_venta: id, fecha: fechaHora(new Date()), id_empleado: venta.id_empleado, ...cab });
            }
            let idDet = siguienteId(d.detalle_venta, 'id_detalle');
            lineas.forEach((l) => d.detalle_venta.push({ id_detalle: idDet++, id_venta: id, ...l }));
            grabar(d);
            return id;
        },
        reiniciar() { localStorage.removeItem(CLAVE); },
    };

    // ------------------------------------------------------------------ MODO PHP (MySQL)
    async function llamar(archivo, accion, cuerpo = null) {
        const url = `${CONFIG.API_URL}/${archivo}.php?accion=${accion}`;
        const resp = await fetch(url, cuerpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) } : {});
        const json = await resp.json();
        if (!json.ok) error(json.mensaje || 'Error en el servidor');
        return json;
    }
    const php = {
        listar: async (tabla) => (await llamar(tabla, 'listar')).datos,
        guardar: async (tabla, obj) => (await llamar(tabla, 'guardar', obj)).id,
        eliminar: async (tabla, id) => { await llamar(tabla, 'eliminar', { id }); },
        login: async (usuario, contrasena) => (await llamar('login', 'ingresar', { usuario, contrasena })).usuario,
        guardarVenta: async (venta, items) => (await llamar('venta', 'guardar', { ...venta, items })).id,
        reiniciar() {},
    };

    const motor = () => (CONFIG.MODO === 'php' ? php : local);
    /* Todas las funciones devuelven promesas, así funcionan igual en los dos modos */
    return {
        listar: async (tabla) => motor().listar(tabla),
        guardar: async (tabla, obj) => motor().guardar(tabla, obj),
        eliminar: async (tabla, id) => motor().eliminar(tabla, id),
        login: async (u, c) => motor().login(u, c),
        guardarVenta: async (venta, items) => motor().guardarVenta(venta, items),
        reiniciar: () => motor().reiniciar(),
        hoyISO,
    };
})();
