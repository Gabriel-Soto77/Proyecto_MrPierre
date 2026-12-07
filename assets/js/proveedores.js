/* Módulo Proveedores (solo Administrador) */
armarPlantilla();
const tbody = document.querySelector('#tabla tbody');
const form = document.getElementById('form');
const modal = new bootstrap.Modal('#modal');
let proveedores = [];

async function listar() {
    proveedores = await Datos.listar('proveedor');
    const insumos = [...new Set(proveedores.map((p) => p.tipo_insumo))];
    const actual = fInsumo.value;
    fInsumo.innerHTML = '<option value="">Todos los insumos</option>' + insumos.map((i) => `<option>${esc(i)}</option>`).join('');
    fInsumo.value = actual;
    tbody.innerHTML = proveedores.map((p, i) => `<tr>
        <td>${i + 1}</td><td>${esc(p.razon_social)}</td><td>${p.ruc}</td><td>${esc(p.telefono)}</td>
        <td class="desc">${esc(p.direccion)}</td><td>${esc(p.correo)}</td><td><span class="badge text-bg-info">${esc(p.tipo_insumo)}</span></td>
        <td class="acciones"><button class="btn btn-sm btn-outline-primary" data-editar="${p.id_proveedor}"><i class="bi bi-pencil"></i> Modificar</button>
            <button class="btn btn-sm btn-outline-danger" data-eliminar="${p.id_proveedor}"><i class="bi bi-trash"></i> Eliminar</button></td></tr>`).join('');
    filtrar();
}
const filtrar = () => filtrarFilas(tbody, buscar.value, (f) => !fInsumo.value || f.cells[6].textContent === fInsumo.value);
buscar.addEventListener('input', filtrar);
fInsumo.addEventListener('change', filtrar);

function abrir(p = null) {
    llenarForm(form, p || { id_proveedor: '' });
    modalTitulo.textContent = p ? 'Modificar proveedor' : 'Registrar proveedor';
    btnGuardar.textContent = p ? 'Guardar cambios' : 'Registrar proveedor';
    modal.show();
}
btnNuevo.addEventListener('click', () => abrir());

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!formValido(form)) return;
    const d = leerForm(form);
    d.id_proveedor = Number(d.id_proveedor || 0);
    const esNuevo = !d.id_proveedor;
    try {
        await Datos.guardar('proveedor', d);
        modal.hide();
        aviso(esNuevo ? 'Proveedor registrado correctamente' : 'Proveedor modificado correctamente');
        listar();
    } catch (err) { avisoError(err); }
});

tbody.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.editar) abrir(proveedores.find((x) => x.id_proveedor == b.dataset.editar));
    if (b.dataset.eliminar && (await confirmar('¿Seguro que desea eliminar este proveedor?'))) {
        try { await Datos.eliminar('proveedor', b.dataset.eliminar); aviso('Proveedor eliminado correctamente'); listar(); }
        catch (err) { avisoError(err); }
    }
});

listar().catch(avisoError);
