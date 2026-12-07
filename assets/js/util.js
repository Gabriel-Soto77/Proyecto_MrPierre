/* Funciones comunes: formato, avisos, confirmación, exportar y gráfico */
const soles = (n) => 'S/ ' + Number(n || 0).toFixed(2);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fechaCorta = (f) => new Date(f.replace(' ', 'T')).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
const fechaDMA = (f) => f ? f.slice(0, 10).split('-').reverse().join('/') : '';

/* Aviso flotante (Toast de Bootstrap) */
function aviso(texto, tipo = 'success') {
    let zona = document.getElementById('zonaAvisos');
    if (!zona) {
        zona = document.createElement('div');
        zona.id = 'zonaAvisos';
        zona.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        document.body.append(zona);
    }
    const t = document.createElement('div');
    t.className = `toast align-items-center text-bg-${tipo} border-0`;
    t.innerHTML = `<div class="d-flex"><div class="toast-body fw-semibold">${esc(texto)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
    zona.append(t);
    const toast = new bootstrap.Toast(t, { delay: 3500 });
    t.addEventListener('hidden.bs.toast', () => t.remove());
    toast.show();
}
const avisoError = (e) => aviso(e.message || e, 'danger');

/* Ventana de confirmación (Modal de Bootstrap) que devuelve una promesa */
function confirmar(texto, boton = 'Eliminar') {
    return new Promise((resolver) => {
        const div = document.createElement('div');
        div.className = 'modal fade';
        div.innerHTML = `<div class="modal-dialog modal-dialog-centered"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title"><i class="bi bi-exclamation-triangle text-warning me-2"></i>Confirmar</h5></div>
            <div class="modal-body">${esc(texto)}</div>
            <div class="modal-footer"><button class="btn btn-secondary" data-r="no">Cancelar</button><button class="btn btn-danger" data-r="si">${esc(boton)}</button></div>
        </div></div>`;
        document.body.append(div);
        const m = new bootstrap.Modal(div, { backdrop: 'static' });
        let r = false;
        div.addEventListener('click', (e) => { if (e.target.dataset.r) { r = e.target.dataset.r === 'si'; m.hide(); } });
        div.addEventListener('hidden.bs.modal', () => { div.remove(); resolver(r); });
        m.show();
    });
}

/* Formularios */
function llenarForm(form, datos) {
    form.reset();
    form.classList.remove('was-validated');
    for (const [k, v] of Object.entries(datos)) {
        const c = form.elements[k];
        if (c && c.type !== 'file') c.value = v ?? '';
    }
}
const leerForm = (form) => Object.fromEntries(new FormData(form));
function formValido(form) {
    form.classList.add('was-validated');
    return form.checkValidity();
}

/* Búsqueda rápida en tablas */
function filtrarFilas(tbody, texto, extra = () => true) {
    const t = texto.trim().toLowerCase();
    for (const f of tbody.rows) f.classList.toggle('d-none', !(f.textContent.toLowerCase().includes(t) && extra(f)));
}

/* Exportar la tabla visible a Excel o PDF */
function exportarTabla(tabla, nombre, formato) {
    const copia = tabla.cloneNode(true);
    copia.querySelectorAll('tr.d-none, .acciones, img').forEach((x) => x.remove());
    copia.removeAttribute('class');
    const titulo = `MR PIERRE PREMIUM - ${nombre}`;
    const fecha = new Date().toLocaleString('es-PE');
    if (formato === 'excel') {
        const html = `<html><head><meta charset="UTF-8"></head><body><h3>${titulo}</h3><p>${fecha}</p>${copia.outerHTML}</body></html>`;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(['﻿' + html], { type: 'application/vnd.ms-excel' }));
        a.download = nombre.replace(/\s+/g, '_') + '.xls';
        a.click();
        return;
    }
    const v = window.open('', '_blank');
    v.document.write(`<html><head><meta charset="UTF-8"><title>${titulo}</title><style>body{font-family:Arial;font-size:12px;margin:24px}
        table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border:1px solid #999;padding:5px;text-align:left}th{background:#1f2433;color:#fff}</style>
        </head><body><h2>${titulo}</h2><p>Generado: ${fecha}</p>${copia.outerHTML}</body></html>`);
    v.document.close(); v.focus(); v.print();
}
document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-exportar]');
    if (b) exportarTabla(document.getElementById('tabla'), document.title.split('|')[0].trim(), b.dataset.exportar);
});

/* Gráfico de barras sin librerías */
function dibujarBarras(contenedor, datos) {
    const max = Math.max(1, ...datos.map((d) => d.valor));
    const denso = datos.length > 12;
    contenedor.classList.toggle('denso', denso);
    contenedor.innerHTML = datos.length ? datos.map((d) => `
        <div class="barra-g" title="${esc(d.etiqueta)}: ${d.valor}">
            <span class="valor">${d.texto ?? d.valor}</span>
            <div style="height:${(d.valor / max) * 100}%"></div>
            <span class="etq">${esc(denso ? String(d.etiqueta).split('/')[0] : d.etiqueta)}</span>
        </div>`).join('') : '<p class="text-secondary m-auto">Sin datos para mostrar</p>';
}

/* Une tablas por llave (como un INNER JOIN) */
const indexar = (filas, pk) => Object.fromEntries(filas.map((f) => [f[pk], f]));
