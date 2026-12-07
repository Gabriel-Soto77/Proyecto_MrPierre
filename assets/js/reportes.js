/* Módulo Reportes (solo Administrador): arma cada reporte con los datos de la BD */
armarPlantilla();
const FILTROS = {
    ventas: ['Todos los pagos', 'Efectivo', 'Yape'],
    productos_vendidos: ['Sin filtro'],
    productos: ['Todos los estados', 'Disponible', 'Agotado'],
    clientes: ['Sin filtro'],
    empleados: ['Todos los cargos', 'Administrador', 'Mesero', 'Cocinero'],
    proveedores: ['Todos los insumos', 'Pollo', 'Aceite', 'Papa', 'Bebidas'],
};
const CON_FECHA = ['ventas', 'productos_vendidos'];
const DINERO = ['Total', 'Importe', 'Precio'];
const thead = document.querySelector('#tabla thead');
const tbody = document.querySelector('#tabla tbody');

const hoy = Datos.hoyISO();
desde.value = hoy.slice(0, 8) + '01';
hasta.value = hoy;

function prepararFiltros() {
    filtro.innerHTML = FILTROS[tipo.value].map((f, i) => `<option value="${i ? f : ''}">${f}</option>`).join('');
    desde.disabled = hasta.disabled = !CON_FECHA.includes(tipo.value);
}
tipo.addEventListener('change', () => { prepararFiltros(); generar(); });

async function armar() {
    const [ventas, det, prod, cat, cli, emp, rol, prov] = await Promise.all(
        ['venta', 'detalle_venta', 'producto', 'categoria', 'cliente', 'empleado', 'rol', 'proveedor'].map(Datos.listar));
    const P = indexar(prod, 'id_producto'), C = indexar(cat, 'id_categoria'), CL = indexar(cli, 'id_cliente'), R = indexar(rol, 'id_rol');
    const enRango = (v) => v.fecha.slice(0, 10) >= desde.value && v.fecha.slice(0, 10) <= hasta.value;
    const f = filtro.value;
    switch (tipo.value) {
        case 'ventas': {
            const vs = ventas.filter((v) => enRango(v) && (!f || v.medio_pago === f)).sort((a, b) => a.fecha.localeCompare(b.fecha));
            const porDia = {};
            vs.forEach((v) => { const d = v.fecha.slice(8, 10) + '/' + v.fecha.slice(5, 7); porDia[d] = (porDia[d] || 0) + Number(v.total); });
            return { filas: vs.map((v) => ({ 'N°': v.id_venta, Fecha: fechaCorta(v.fecha), Cliente: CL[v.id_cliente]?.nombre, Modalidad: v.modalidad,
                     Pago: v.medio_pago, Comprobante: v.tipo_comprobante, Total: v.total })),
                     grafico: Object.entries(porDia).map(([etiqueta, valor]) => ({ etiqueta, valor, texto: Math.round(valor) })), titulo: 'Ventas por día (S/)' };
        }
        case 'productos_vendidos': {
            const ids = new Set(ventas.filter(enRango).map((v) => v.id_venta));
            const acc = {};
            det.filter((d) => ids.has(d.id_venta)).forEach((d) => {
                acc[d.id_producto] ??= { cant: 0, imp: 0 };
                acc[d.id_producto].cant += Number(d.cantidad); acc[d.id_producto].imp += Number(d.subtotal);
            });
            const filas = Object.entries(acc).sort((a, b) => b[1].cant - a[1].cant)
                .map(([id, x]) => ({ Producto: P[id]?.nombre, Categoría: C[P[id]?.id_categoria]?.nombre, Cantidad: x.cant, Importe: x.imp }));
            return { filas, grafico: filas.slice(0, 8).map((x) => ({ etiqueta: x.Producto, valor: x.Cantidad })), titulo: 'Cantidad vendida' };
        }
        case 'productos':
            return { filas: prod.filter((p) => !f || p.estado === f).map((p) => ({ Producto: p.nombre, Categoría: C[p.id_categoria]?.nombre, Precio: p.precio, Estado: p.estado })) };
        case 'clientes':
            return { filas: cli.map((c) => {
                const vs = ventas.filter((v) => v.id_cliente === c.id_cliente);
                return { Cliente: c.nombre, Doc: c.tipo_documento, Número: c.num_documento, Teléfono: c.telefono, Compras: vs.length, Total: vs.reduce((s, v) => s + Number(v.total), 0) };
            }).sort((a, b) => b.Total - a.Total) };
        case 'empleados':
            return { filas: emp.filter((e) => !f || R[e.id_rol]?.nombre === f).map((e) => ({ Empleado: `${e.nombres} ${e.apellidos}`, Cargo: R[e.id_rol]?.nombre, DNI: e.dni, Ingreso: fechaDMA(e.fecha_ingreso) })) };
        case 'proveedores':
            return { filas: prov.filter((p) => !f || p.tipo_insumo === f).map((p) => ({ Proveedor: p.razon_social, RUC: p.ruc, Insumo: p.tipo_insumo, Teléfono: p.telefono, Correo: p.correo })) };
    }
}

/* Para reportes sin gráfico propio: cuenta por la segunda columna */
function distribucion(filas) {
    if (!filas.length) return [];
    const col = Object.keys(filas[0])[1], cuenta = {};
    filas.forEach((f) => (cuenta[f[col]] = (cuenta[f[col]] || 0) + 1));
    return Object.entries(cuenta).map(([etiqueta, valor]) => ({ etiqueta, valor }));
}

async function generar() {
    try {
        const { filas, grafico: g, titulo } = await armar();
        const nombre = tipo.options[tipo.selectedIndex].text;
        tituloRep.textContent = `Reporte: ${nombre}`;
        document.title = `Reporte ${nombre} | MR PIERRE PREMIUM`;
        const cols = filas.length ? Object.keys(filas[0]) : [];
        thead.innerHTML = '<tr>' + cols.map((c) => `<th>${esc(c)}</th>`).join('') + '</tr>';
        tbody.innerHTML = filas.map((f) => '<tr>' + cols.map((c) => `<td>${DINERO.includes(c) ? soles(f[c]) : esc(f[c])}</td>`).join('') + '</tr>').join('')
            || '<tr><td>No hay registros</td></tr>';
        tituloGraf.textContent = titulo || 'Distribución';
        dibujarBarras(grafico, g || distribucion(filas));
        const suma = (c) => filas.reduce((s, f) => s + Number(f[c] || 0), 0);
        const item = (t, v) => `<li class="list-group-item d-flex justify-content-between"><span>${t}</span><b>${v}</b></li>`;
        let html = item('Registros', filas.length);
        if (tipo.value === 'ventas') html += item('Total vendido', soles(suma('Total'))) + item('Ticket promedio', soles(suma('Total') / (filas.length || 1)));
        if (tipo.value === 'productos_vendidos') html += item('Unidades vendidas', suma('Cantidad')) + item('Importe', soles(suma('Importe')));
        resumen.innerHTML = html;
    } catch (err) { avisoError(err); }
}

btnGenerar.addEventListener('click', generar);
prepararFiltros();
generar();
