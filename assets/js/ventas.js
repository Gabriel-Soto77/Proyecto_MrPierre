/* Módulo Ventas: registrar, ver, editar y eliminar ventas */
const usuario = armarPlantilla();
const tbody = document.querySelector('#tabla tbody');
const modalDetalle = new bootstrap.Modal('#modalDetalle');
let clientes = [], productos = [], ventas = [], detalles = [];
let carrito = [];      // { id_producto, nombre, precio, cantidad }
let clienteId = null;
let ventaEditando = 0;

async function cargar() {
    [clientes, productos, ventas, detalles] = await Promise.all(['cliente', 'producto', 'venta', 'detalle_venta'].map(Datos.listar));
    pintarClientes(); pintarProductos(); pintarDetalle(); listar();
}

function pintarClientes() {
    const t = buscarCliente.value.toLowerCase();
    listaClientes.innerHTML = clientes.filter((c) => (c.nombre + c.num_documento).toLowerCase().includes(t)).slice(0, 6)
        .map((c) => `<button type="button" class="list-group-item list-group-item-action ${c.id_cliente === clienteId ? 'active' : ''}" data-id="${c.id_cliente}">
            ${esc(c.nombre)}<br><small class="text-secondary">${c.tipo_documento} ${c.num_documento}</small></button>`).join('');
}

function pintarProductos() {
    const t = buscarProducto.value.toLowerCase();
    listaProductos.innerHTML = productos.filter((p) => p.nombre.toLowerCase().includes(t)).map((p) => {
        const ag = p.estado === 'Agotado';
        return `<div class="list-group-item d-flex align-items-center gap-2 ${ag ? 'opacity-50' : ''}">
            <div class="me-auto">${esc(p.nombre)}<br><small class="text-secondary">${soles(p.precio)}${ag ? ' · Agotado' : ''}</small></div>
            <input type="number" class="form-control form-control-sm" style="width:64px" min="1" value="1" id="cant${p.id_producto}" ${ag ? 'disabled' : ''}>
            <button class="btn btn-sm btn-primary" data-agregar="${p.id_producto}" ${ag ? 'disabled' : ''}><i class="bi bi-plus-lg"></i></button></div>`;
    }).join('');
}

function pintarDetalle() {
    detalle.innerHTML = carrito.map((it, i) => `<li class="list-group-item d-flex align-items-center px-0">
        <span class="me-auto">${esc(it.nombre)} <span class="text-secondary">x${it.cantidad}</span></span>
        <b class="me-2">${soles(it.precio * it.cantidad)}</b>
        <button class="btn btn-sm btn-outline-danger" data-quitar="${i}" title="Quitar"><i class="bi bi-x"></i></button></li>`).join('')
        || '<li class="list-group-item px-0 text-secondary">Aún no hay productos</li>';
    total.textContent = soles(carrito.reduce((s, it) => s + it.precio * it.cantidad, 0));
}

function elegirCliente(id) {
    clienteId = id ? Number(id) : null;
    const c = clientes.find((x) => x.id_cliente === clienteId);
    clienteElegido.textContent = c ? `Cliente: ${c.nombre}` : 'Ningún cliente seleccionado';
    pintarClientes();
}

buscarCliente.addEventListener('input', pintarClientes);
buscarProducto.addEventListener('input', pintarProductos);
listaClientes.addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) elegirCliente(b.dataset.id); });
listaProductos.addEventListener('click', (e) => {
    const b = e.target.closest('[data-agregar]'); if (!b) return;
    const id = Number(b.dataset.agregar);
    const p = productos.find((x) => x.id_producto === id);
    const cant = Math.max(1, parseInt(document.getElementById('cant' + id).value) || 1);
    const ya = carrito.find((x) => x.id_producto === id);
    if (ya) ya.cantidad += cant;
    else carrito.push({ id_producto: id, nombre: p.nombre, precio: Number(p.precio), cantidad: cant });
    pintarDetalle();
});
detalle.addEventListener('click', (e) => {
    const b = e.target.closest('[data-quitar]');
    if (b) { carrito.splice(b.dataset.quitar, 1); pintarDetalle(); }
});

const radio = (n) => document.querySelector(`input[name="${n}"]:checked`).value;
const marcar = (n, v) => (document.querySelector(`input[name="${n}"][value="${v}"]`).checked = true);

function limpiar() {
    carrito = []; ventaEditando = 0;
    elegirCliente(null);
    tituloDetalle.innerHTML = '<span class="badge text-bg-dark me-1">3</span>Detalle y pago';
    btnRegistrar.innerHTML = '<i class="bi bi-check2-circle me-1"></i>Registrar venta';
    marcar('medio_pago', 'Efectivo'); marcar('modalidad', 'Local'); marcar('tipo_comprobante', 'Boleta');
    pintarDetalle();
}

btnCancelar.addEventListener('click', async () => {
    if (!carrito.length || (await confirmar('¿Cancelar la venta actual? Se quitarán los productos agregados.', 'Sí, cancelar'))) limpiar();
});

btnRegistrar.addEventListener('click', async () => {
    if (!clienteId) return aviso('Seleccione un cliente', 'danger');
    if (!carrito.length) return aviso('Agregue al menos un producto', 'danger');
    try {
        await Datos.guardarVenta({ id_venta: ventaEditando, id_cliente: clienteId, id_empleado: usuario.id,
            medio_pago: radio('medio_pago'), modalidad: radio('modalidad'), tipo_comprobante: radio('tipo_comprobante') }, carrito);
        aviso(ventaEditando ? 'Venta modificada correctamente' : 'Venta registrada correctamente');
        limpiar();
        [ventas, detalles] = await Promise.all([Datos.listar('venta'), Datos.listar('detalle_venta')]);
        listar();
    } catch (err) { avisoError(err); }
});

function listar() {
    const cli = indexar(clientes, 'id_cliente'), prod = indexar(productos, 'id_producto');
    const orden = [...ventas].sort((a, b) => b.fecha.localeCompare(a.fecha));
    tbody.innerHTML = orden.map((v) => {
        const items = detalles.filter((d) => d.id_venta === v.id_venta).map((d) => `${d.cantidad}x ${prod[d.id_producto]?.nombre}`).join(', ');
        return `<tr data-fecha="${v.fecha.slice(0, 10)}">
        <td>${v.id_venta}</td><td>${fechaCorta(v.fecha)}</td><td>${esc(cli[v.id_cliente]?.nombre)}</td><td class="desc">${esc(items)}</td>
        <td>${v.modalidad}</td><td>${v.medio_pago}</td><td>${v.tipo_comprobante}</td><td class="fw-bold">${soles(v.total)}</td>
        <td class="acciones"><button class="btn btn-sm btn-outline-secondary" data-ver="${v.id_venta}"><i class="bi bi-eye"></i></button>
        <button class="btn btn-sm btn-outline-primary" data-editar="${v.id_venta}"><i class="bi bi-pencil"></i></button>
        ${usuario.rol === 'Administrador' ? `<button class="btn btn-sm btn-outline-danger" data-eliminar="${v.id_venta}"><i class="bi bi-trash"></i></button>` : ''}</td></tr>`;
    }).join('');
    filtrar();
}
const filtrar = () => filtrarFilas(tbody, buscar.value, (f) =>
    (!fDesde.value || f.dataset.fecha >= fDesde.value) && (!fHasta.value || f.dataset.fecha <= fHasta.value));
[buscar, fDesde, fHasta].forEach((c) => c.addEventListener('input', filtrar));

tbody.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const id = Number(b.dataset.ver || b.dataset.editar || b.dataset.eliminar);
    const venta = ventas.find((v) => v.id_venta === id);
    const lineas = detalles.filter((d) => d.id_venta === id);
    const prod = indexar(productos, 'id_producto');
    if (b.dataset.ver) {
        detTitulo.textContent = `Detalle de la venta N° ${id}`;
        detCuerpo.innerHTML = lineas.map((x) => `<tr><td>${esc(prod[x.id_producto]?.nombre)}</td><td>${x.cantidad}</td><td>${soles(x.precio_unitario)}</td><td>${soles(x.subtotal)}</td></tr>`).join('')
            + `<tr class="table-light fw-bold"><td colspan="3">TOTAL</td><td>${soles(venta.total)}</td></tr>`;
        modalDetalle.show();
    }
    if (b.dataset.editar) {
        ventaEditando = id;
        carrito = lineas.map((x) => ({ id_producto: x.id_producto, nombre: prod[x.id_producto]?.nombre, precio: Number(x.precio_unitario), cantidad: Number(x.cantidad) }));
        elegirCliente(venta.id_cliente);
        marcar('medio_pago', venta.medio_pago); marcar('modalidad', venta.modalidad); marcar('tipo_comprobante', venta.tipo_comprobante);
        tituloDetalle.innerHTML = `<span class="badge text-bg-warning me-1">3</span>Editando venta N° ${id}`;
        btnRegistrar.innerHTML = '<i class="bi bi-save me-1"></i>Guardar cambios';
        pintarDetalle();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (b.dataset.eliminar && (await confirmar('¿Eliminar esta venta? Esta acción no se puede deshacer.'))
        && (await confirmar('Confirme por segunda vez: se borrará la venta y su detalle.', 'Sí, eliminar'))) {
        try {
            await Datos.eliminar('venta', id);
            aviso('Venta eliminada correctamente');
            [ventas, detalles] = await Promise.all([Datos.listar('venta'), Datos.listar('detalle_venta')]);
            listar();
        } catch (err) { avisoError(err); }
    }
});

cargar().catch(avisoError);
