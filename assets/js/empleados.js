/* Módulo Empleados (solo Administrador) */
const usuario = armarPlantilla();
const tbody = document.querySelector('#tabla tbody');
const form = document.getElementById('form');
const modal = new bootstrap.Modal('#modal');
let empleados = [], roles = {};

async function listar() {
    const [emp, rol] = await Promise.all([Datos.listar('empleado'), Datos.listar('rol')]);
    roles = indexar(rol, 'id_rol');
    empleados = emp;
    if (!form.elements.id_rol.options.length) {
        form.elements.id_rol.innerHTML = rol.map((r) => `<option value="${r.id_rol}">${esc(r.nombre)}</option>`).join('');
        fCargo.innerHTML += rol.map((r) => `<option>${esc(r.nombre)}</option>`).join('');
    }
    tbody.innerHTML = empleados.map((e, i) => `<tr>
        <td>${i + 1}</td><td>${esc(e.nombres)} ${esc(e.apellidos)}</td><td>${e.dni}</td>
        <td><span class="badge text-bg-primary">${esc(roles[e.id_rol]?.nombre)}</span></td><td>${esc(e.telefono)}</td>
        <td>${fechaDMA(e.fecha_ingreso)}</td><td>${esc(e.usuario)}</td>
        <td class="acciones"><button class="btn btn-sm btn-outline-primary" data-editar="${e.id_empleado}"><i class="bi bi-pencil"></i> Modificar</button>
            <button class="btn btn-sm btn-outline-danger" data-eliminar="${e.id_empleado}"><i class="bi bi-trash"></i> Eliminar</button></td></tr>`).join('');
    filtrar();
}
const filtrar = () => filtrarFilas(tbody, buscar.value, (f) => !fCargo.value || f.cells[3].textContent === fCargo.value);
buscar.addEventListener('input', filtrar);
fCargo.addEventListener('change', filtrar);

function abrir(emp = null) {
    llenarForm(form, emp ? { ...emp, contrasena: '' } : { id_empleado: '', fecha_ingreso: Datos.hoyISO() });
    modalTitulo.textContent = emp ? 'Modificar empleado' : 'Registrar empleado';
    btnGuardar.textContent = emp ? 'Guardar cambios' : 'Agregar empleado';
    ayudaClave.textContent = emp ? '(dejar vacío para no cambiar)' : '*';
    form.elements.contrasena.required = !emp;
    modal.show();
}
btnNuevo.addEventListener('click', () => abrir());

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!formValido(form)) return;
    const d = leerForm(form);
    d.id_empleado = Number(d.id_empleado || 0);
    const esNuevo = !d.id_empleado;
    d.id_rol = Number(d.id_rol);
    try {
        await Datos.guardar('empleado', d);
        modal.hide();
        aviso(esNuevo ? 'Empleado registrado correctamente' : 'Empleado modificado correctamente');
        listar();
    } catch (err) { avisoError(err); }
});

tbody.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.editar) abrir(empleados.find((x) => x.id_empleado == b.dataset.editar));
    if (b.dataset.eliminar) {
        if (Number(b.dataset.eliminar) === usuario.id) return aviso('No puede eliminar su propia cuenta', 'warning');
        if (!(await confirmar('¿Seguro que desea eliminar este empleado? Ya no podrá entrar al sistema.'))) return;
        try { await Datos.eliminar('empleado', b.dataset.eliminar); aviso('Empleado eliminado correctamente'); listar(); }
        catch (err) { avisoError(err); }
    }
});

listar().catch(avisoError);
