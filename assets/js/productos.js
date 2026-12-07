/* Módulo Productos: el Administrador gestiona todo, el Cocinero cambia la disponibilidad y el Mesero solo consulta */
const usuario = armarPlantilla();
const esAdmin = usuario.rol === 'Administrador';
const tbody = document.querySelector('#tabla tbody');
const form = document.getElementById('form');
const formCat = document.getElementById('formCat');
const modal = new bootstrap.Modal('#modal');
const modalCat = new bootstrap.Modal('#modalCat');
let productos = [], categorias = [];

if (!esAdmin) document.querySelectorAll('.solo-admin').forEach((b) => b.remove());

const miniatura = (p, clase = 'mini-img') => p.imagen
    ? `<img class="${clase}" src="${p.imagen.startsWith('data:') ? p.imagen : 'assets/img/productos/' + esc(p.imagen)}" alt="">`
    : `<span class="${clase}">${esc(p.nombre[0])}</span>`;
const estado = (p) => `<span class="badge rounded-pill ${p.estado === 'Disponible' ? 'text-bg-success' : 'text-bg-danger'}">${p.estado}</span>`;

function acciones(p) {
    const cambio = p.estado === 'Disponible' ? 'Agotado' : 'Disponible';
    let html = '';
    if (usuario.rol !== 'Mesero') html += `<button class="btn btn-sm btn-warning" data-estado="${p.id_producto}" data-valor="${cambio}"><i class="bi bi-arrow-repeat"></i> Marcar ${cambio.toLowerCase()}</button> `;
    if (esAdmin) html += `<button class="btn btn-sm btn-outline-primary" data-editar="${p.id_producto}"><i class="bi bi-pencil"></i> Modificar</button>
                          <button class="btn btn-sm btn-outline-danger" data-eliminar="${p.id_producto}"><i class="bi bi-trash"></i> Eliminar</button>`;
    return html || '<span class="text-secondary">Solo consulta</span>';
}

async function cargarCategorias() {
    categorias = await Datos.listar('categoria');
    form.elements.id_categoria.innerHTML = categorias.map((c) => `<option value="${c.id_categoria}">${esc(c.nombre)}</option>`).join('');
    const actual = fCategoria.value;
    fCategoria.innerHTML = '<option value="">Todas las categorías</option>' + categorias.map((c) => `<option>${esc(c.nombre)}</option>`).join('');
    fCategoria.value = actual;
    listaCat.innerHTML = categorias.map((c) => `<li class="list-group-item d-flex justify-content-between align-items-center">${esc(c.nombre)}
        <button type="button" class="btn btn-sm btn-outline-primary" data-cat="${c.id_categoria}">Modificar</button></li>`).join('');
}

async function listar() {
    productos = await Datos.listar('producto');
    const cat = indexar(categorias, 'id_categoria');
    productos.forEach((p) => (p.categoria = cat[p.id_categoria]?.nombre || ''));
    tbody.innerHTML = productos.map((p) => `<tr data-cat="${esc(p.categoria)}" data-est="${p.estado}">
        <td>${miniatura(p)}</td><td class="fw-semibold">${esc(p.nombre)}</td><td>${esc(p.categoria)}</td><td>${soles(p.precio)}</td>
        <td>${estado(p)}</td><td class="desc">${esc(p.descripcion)}</td><td class="acciones">${acciones(p)}</td></tr>`).join('');
    galeria.innerHTML = productos.map((p) => `<div class="col-sm-6 col-md-4 col-xl-3 ficha" data-cat="${esc(p.categoria)}" data-est="${p.estado}">
        <div class="card h-100 text-center"><div class="card-body">${miniatura(p)}
        <h3 class="h6 mt-2 mb-1">${esc(p.nombre)}</h3><p class="text-secondary small mb-2">${esc(p.categoria)} · ${soles(p.precio)}</p>${estado(p)}
        <div class="acciones mt-2 d-flex flex-wrap gap-1 justify-content-center">${acciones(p)}</div></div></div></div>`).join('');
    filtrar();
}

function filtrar() {
    const ok = (el) => (!fCategoria.value || el.dataset.cat === fCategoria.value) && (!fEstado.value || el.dataset.est === fEstado.value);
    filtrarFilas(tbody, buscar.value, ok);
    for (const f of galeria.children) f.classList.toggle('d-none', !(f.textContent.toLowerCase().includes(buscar.value.toLowerCase()) && ok(f)));
}
[buscar, fCategoria, fEstado].forEach((c) => c.addEventListener('input', filtrar));

document.querySelectorAll('[data-vista]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('[data-vista]').forEach((x) => x.classList.toggle('active', x === b));
    document.querySelector('.table-responsive').classList.toggle('d-none', b.dataset.vista !== 'tabla');
    galeria.classList.toggle('d-none', b.dataset.vista !== 'galeria');
}));

function abrir(p = null) {
    llenarForm(form, p || { id_producto: '', estado: 'Disponible' });
    modalTitulo.textContent = p ? 'Modificar producto' : 'Registrar producto';
    btnGuardar.textContent = p ? 'Guardar cambios' : 'Registrar producto';
    modal.show();
}
document.getElementById('btnNuevo')?.addEventListener('click', () => abrir());
document.getElementById('btnCategoria')?.addEventListener('click', () => { llenarForm(formCat, { id_categoria: '' }); modalCat.show(); });

/* La imagen se reduce a 300 px antes de guardarla */
function leerImagen(archivo) {
    return new Promise((resolver) => {
        if (!archivo) return resolver(null);
        const lector = new FileReader();
        lector.onload = () => {
            const img = new Image();
            img.onload = () => {
                const lado = 300, c = document.createElement('canvas');
                const k = Math.min(1, lado / Math.max(img.width, img.height));
                c.width = img.width * k; c.height = img.height * k;
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                resolver(c.toDataURL('image/jpeg', 0.8));
            };
            img.src = lector.result;
        };
        lector.readAsDataURL(archivo);
    });
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!formValido(form)) return;
    const d = leerForm(form);
    const imagen = await leerImagen(form.elements.imagen.files[0]);
    delete d.imagen;
    if (imagen) d.imagen = imagen;
    d.id_producto = Number(d.id_producto || 0);
    const esNuevo = !d.id_producto;
    d.id_categoria = Number(d.id_categoria);
    d.precio = Number(d.precio);
    try {
        await Datos.guardar('producto', d);
        modal.hide();
        aviso(esNuevo ? 'Producto registrado correctamente' : 'Producto modificado correctamente');
        listar();
    } catch (err) { avisoError(err); }
});

formCat.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!formValido(formCat)) return;
    const d = leerForm(formCat);
    d.id_categoria = Number(d.id_categoria || 0);
    const esNueva = !d.id_categoria;
    try {
        await Datos.guardar('categoria', d);
        aviso(esNueva ? 'Categoría registrada correctamente' : 'Categoría modificada correctamente');
        llenarForm(formCat, { id_categoria: '' });
        await cargarCategorias(); listar();
    } catch (err) { avisoError(err); }
});
listaCat.addEventListener('click', (e) => {
    const id = e.target.dataset.cat;
    if (id) llenarForm(formCat, categorias.find((c) => c.id_categoria == id));
});

document.querySelector('main').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    try {
        if (d.estado) {
            const p = productos.find((x) => x.id_producto == d.estado);
            await Datos.guardar('producto', { id_producto: p.id_producto, estado: d.valor });
            aviso(`Producto marcado como ${d.valor}`); listar();
        }
        if (d.editar) abrir(productos.find((x) => x.id_producto == d.editar));
        if (d.eliminar && (await confirmar('¿Seguro que desea eliminar este producto de la carta?'))) {
            await Datos.eliminar('producto', d.eliminar); aviso('Producto eliminado correctamente'); listar();
        }
    } catch (err) { avisoError(err); }
});

cargarCategorias().then(listar).catch(avisoError);
