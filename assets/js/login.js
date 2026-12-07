/* Inicio de sesión */
if (Sesion.usuario()) location.replace('panel.html');

const form = document.getElementById('formLogin');
const caja = document.getElementById('error');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    caja.classList.add('d-none');
    if (!formValido(form)) return;
    try {
        const u = await Datos.login(usuario.value.trim(), contrasena.value);
        Sesion.iniciar(u);
        location.href = 'panel.html';
    } catch (err) {
        caja.textContent = err.message;
        caja.classList.remove('d-none');
        contrasena.value = '';
        form.classList.remove('was-validated');
    }
});
