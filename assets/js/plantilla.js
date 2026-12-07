/* Arma el menú lateral (según el rol) y la barra superior de cada página */
const MENU = [
    ['panel', 'Panel Principal', 'bi-speedometer2'],
    ['productos', 'Productos', 'bi-egg-fried'],
    ['clientes', 'Clientes', 'bi-people'],
    ['proveedores', 'Proveedores', 'bi-truck'],
    ['empleados', 'Empleados', 'bi-person-badge'],
    ['ventas', 'Ventas', 'bi-cart3'],
    ['reportes', 'Reportes', 'bi-bar-chart-line'],
];

function armarPlantilla() {
    const modulo = document.body.dataset.modulo;
    const u = Sesion.proteger(modulo);
    if (!u) return null;
    const titulo = MENU.find((m) => m[0] === modulo)[1];
    const enlaces = MENU.filter(([m]) => Sesion.puedeVer(m)).map(([m, nombre, icono]) => `
        <li class="nav-item"><a class="nav-link ${m === modulo ? 'active' : ''}" href="${m}.html"><i class="bi ${icono} me-2"></i>${nombre}</a></li>`).join('');

    document.getElementById('lateral').innerHTML = `
        <div class="offcanvas-header border-bottom border-secondary">
            <div class="marca">MR PIERRE<small>PREMIUM</small></div>
            <button type="button" class="btn-close btn-close-white d-lg-none" data-bs-dismiss="offcanvas" data-bs-target="#lateral"></button>
        </div>
        <div class="offcanvas-body d-flex flex-column p-0">
            <div class="d-flex align-items-center gap-2 px-3 py-3 border-bottom border-secondary">
                <div class="avatar">${esc(u.nombre[0])}</div>
                <div><div class="fw-semibold text-white">${esc(u.nombre)}</div><small class="text-secondary">${esc(u.rol)}</small></div>
            </div>
            <ul class="nav nav-pills flex-column p-2 gap-1">${enlaces}</ul>
            <div class="p-2 mt-auto"><button class="btn btn-outline-light w-100" id="btnSalir"><i class="bi bi-box-arrow-left me-2"></i>Cerrar sesión</button></div>
        </div>`;
    document.getElementById('barra').innerHTML = `
        <button class="btn btn-light d-lg-none me-2" data-bs-toggle="offcanvas" data-bs-target="#lateral"><i class="bi bi-list"></i></button>
        <h1 class="h5 mb-0 flex-grow-1">${titulo}</h1>
        <span class="text-secondary small d-none d-md-inline">${CONFIG.EMPRESA}</span>`;
    document.getElementById('btnSalir').addEventListener('click', Sesion.cerrar);
    document.title = `${titulo} | MR PIERRE PREMIUM`;
    return u;
}
