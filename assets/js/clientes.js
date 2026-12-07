/* Módulo Clientes */
armarPlantilla();
const tbody = document.querySelector('#tabla tbody');
const form = document.getElementById('form');
const modal = new bootstrap.Modal('#modal');
let clientes = [];

async function listar() {
    const [cli, ventas] = await Promise.all([Datos.listar('cliente'), Datos.listar('venta')]);
    clientes = cli;
    tbody.innerHTML = clientes.map((c, i) => `<tr>
        <td>${i + 1}</td><td>${esc(c.nombre)}</td><td>${c.tipo_documento}</td><td>${c.num_documento}</td>
        <td>${esc(c.telefono)}</td><td>${esc(c.correo)}</td><td><span class="badge text-bg-secondary">${ventas.filter((v) => v.id_cliente === c.id_cliente).length}</span></td>
        <td class="acciones"><button class="btn btn-sm btn-outline-primary" data-editar="${c.id_cliente}"><i class="bi bi-pencil"></i> Modificar</button>
            <button class="btn btn-sm btn-outline-danger" data-eliminar="${c.id_cliente}"><i class="bi bi-trash"></i> Eliminar</button></td></tr>`).join('');
    filtrarFilas(tbody, buscar.value);
}
buscar.addEventListener('input', () => filtrarFilas(tbody, buscar.value));

/* DNI = 8 dígitos, RUC = 11 dígitos */
const doc = form.elements.num_documento, tipoDoc = form.elements.tipo_documento;
const ajustarPatron = () => { doc.pattern = tipoDoc.value === 'RUC' ? '\\d{11}' : '\\d{8}'; };
tipoDoc.addEventListener('change', ajustarPatron);

function abrir(c = null) {
    llenarForm(form, c || { id_cliente: '', tipo_documento: 'DNI' });
    ajustarPatron();
    modalTitulo.textContent = c ? 'Modificar cliente' : 'Registrar cliente';
    btnGuardar.textContent = c ? 'Guardar cambios' : 'Registrar cliente';
    modal.show();
}
btnNuevo.addEventListener('click', () => abrir());

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!formValido(form)) return aviso(`El ${tipoDoc.value} debe tener ${tipoDoc.value === 'RUC' ? 11 : 8} dígitos y el nombre es obligatorio`, 'danger');
    const d = leerForm(form);
    d.id_cliente = Number(d.id_cliente || 0);
    const esNuevo = !d.id_cliente;
    try {
        await Datos.guardar('cliente', d);
        modal.hide();
        aviso(esNuevo ? 'Cliente registrado correctamente' : 'Cliente modificado correctamente');
        listar();
    } catch (err) { avisoError(err); }
});

tbody.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.editar) abrir(clientes.find((x) => x.id_cliente == b.dataset.editar));
    if (b.dataset.eliminar && (await confirmar('¿Seguro que desea eliminar este cliente?'))) {
        try { await Datos.eliminar('cliente', b.dataset.eliminar); aviso('Cliente eliminado correctamente'); listar(); }
        catch (err) { avisoError(err); }
    }
});

listar().catch(avisoError);
