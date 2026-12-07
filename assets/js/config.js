/* =====================================================================
   CONFIGURACIÓN DE LA CONEXIÓN
   - MODO = 'local' : el sistema funciona solo, guardando los datos en el
                      navegador (localStorage). Sirve para probar y presentar.
   - MODO = 'php'   : el sistema usa la base de datos MySQL MR_PIERRE a través
                      de los archivos PHP de la carpeta API_URL.
                      Ver docs/CONEXION_PHP.md (qué recibe y qué devuelve cada archivo).
   ===================================================================== */
const CONFIG = {
    MODO: 'local',
    API_URL: 'api',          // carpeta donde estarán los .php (ej: api/clientes.php)
    EMPRESA: 'MR PIERRE PREMIUM S.A.C.',
};
