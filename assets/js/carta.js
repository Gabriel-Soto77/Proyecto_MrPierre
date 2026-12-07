/* Página pública: muestra la carta con los productos de la base de datos */
async function cargarCarta() {
    const [productos, categorias] = await Promise.all([Datos.listar('producto'), Datos.listar('categoria')]);
    contenidoCarta.innerHTML = categorias.map((c) => {
        const platos = productos.filter((p) => p.id_categoria === c.id_categoria);
        if (!platos.length) return '';
        return `<section class="mb-4"><h3 class="h4 categoria-titulo">${esc(c.nombre)}</h3><div class="row g-3">` + platos.map((p) => `
            <div class="col-sm-6 col-lg-3"><div class="card plato h-100 border-0 shadow-sm ${p.estado === 'Agotado' ? 'agotado' : ''}"><div class="card-body">
                ${p.imagen ? `<img class="foto" src="${p.imagen.startsWith('data:') ? p.imagen : 'assets/img/productos/' + esc(p.imagen)}" alt="">` : `<div class="foto">${esc(p.nombre[0])}</div>`}
                <h4 class="h6 mt-3 mb-1">${esc(p.nombre)}</h4><p class="text-secondary small">${esc(p.descripcion)}</p>
                <div class="d-flex justify-content-between align-items-center"><span class="fs-5 fw-bold">${soles(p.precio)}</span>
                ${p.estado === 'Agotado' ? '<span class="badge rounded-pill text-bg-danger">Agotado hoy</span>' : ''}</div>
            </div></div></div>`).join('') + '</div></section>';
    }).join('');
}
cargarCarta().catch((e) => (contenidoCarta.textContent = e.message));
