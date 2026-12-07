/* Sesión del usuario y permisos por rol */
const Sesion = (() => {
    const CLAVE = 'mrpierre_sesion';
    const PERMISOS = {
        Administrador: ['panel', 'productos', 'clientes', 'proveedores', 'empleados', 'ventas', 'reportes'],
        Mesero: ['panel', 'productos', 'clientes', 'ventas'],
        Cocinero: ['panel', 'productos'],
    };
    const usuario = () => { try { return JSON.parse(sessionStorage.getItem(CLAVE)); } catch (e) { return null; } };
    return {
        usuario,
        iniciar: (u) => sessionStorage.setItem(CLAVE, JSON.stringify(u)),
        cerrar: () => { sessionStorage.removeItem(CLAVE); location.href = 'index.html'; },
        puedeVer: (modulo) => { const u = usuario(); return !!u && (PERMISOS[u.rol] || []).includes(modulo); },
        /* Sin sesión vuelve al login; sin permiso vuelve al panel */
        proteger(modulo) {
            const u = usuario();
            if (!u) { location.replace('index.html'); return null; }
            if (!this.puedeVer(modulo)) { location.replace('panel.html'); return null; }
            return u;
        },
    };
})();
