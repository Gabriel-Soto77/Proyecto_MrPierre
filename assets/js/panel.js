/* Panel principal: indicadores del día, ventas de la semana y ranking */
armarPlantilla();
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

async function cargarPanel() {
    const [ventas, detalle, productos, clientes] = await Promise.all(['venta', 'detalle_venta', 'producto', 'cliente'].map(Datos.listar));
    const hoy = Datos.hoyISO();
    const deHoy = ventas.filter((v) => v.fecha.startsWith(hoy));
    kVentas.textContent = soles(deHoy.reduce((s, v) => s + Number(v.total), 0));
    kPedidos.textContent = deHoy.length;
    const agotados = productos.filter((p) => p.estado === 'Agotado');
    kAgotados.textContent = agotados.length;
    kClientes.textContent = clientes.length;

    /* últimos 7 días */
    const semana = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const total = ventas.filter((v) => v.fecha.startsWith(iso)).reduce((s, v) => s + Number(v.total), 0);
        semana.push({ etiqueta: DIAS[d.getDay()], valor: total, texto: 'S/ ' + Math.round(total) });
    }
    dibujarBarras(grafSemana, semana);

    const prod = indexar(productos, 'id_producto');
    const cuenta = {};
    detalle.forEach((d) => (cuenta[d.id_producto] = (cuenta[d.id_producto] || 0) + Number(d.cantidad)));
    const top = Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 5);
    ranking.innerHTML = top.map(([id, c]) => `<li class="list-group-item d-flex justify-content-between"><span class="ms-2 me-auto">${esc(prod[id]?.nombre)}</span><span class="badge text-bg-dark">${c}</span></li>`).join('')
        || '<li class="list-group-item">Sin ventas</li>';
    listaAgotados.innerHTML = agotados.map((p) => `<span class="badge rounded-pill text-bg-danger">${esc(p.nombre)}</span>`).join('')
        || '<span class="badge rounded-pill text-bg-success">Todo disponible</span>';
}
cargarPanel().catch(avisoError);
