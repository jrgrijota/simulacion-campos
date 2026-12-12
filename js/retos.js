// RETOS de la escena «Campos: gravedad y electricidad». Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en js/escena.js. Sin álbum.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-campos-retos',
    retos: [
        { id: 'eei', txt: 'En gravitatorio, mide el campo en la Estación Espacial Internacional, a 400 km de altura. ¿Es cero?', pista: 'Con «Tierra sola», el punto de medida ya está allí.' },
        { id: 'nulo', txt: 'Con dos cargas, encuentra un punto donde el campo eléctrico se anule.', pista: 'Prueba con dos cargas iguales: mira entre ellas.' },
        { id: 'soltar', txt: 'Suelta una carga de prueba y comprueba que no sigue su línea de campo.', pista: 'Hace falta que las líneas se curven: usa dos cargas.' },
        { id: 'neutro', txt: 'Lleva la nave al punto entre la Tierra y la Luna donde g = 0. ¿Cuánto vale allí el potencial?', pista: 'Está mucho más cerca de la Luna que de la Tierra.' },
        { id: 'caminos', txt: 'Compara el trabajo de ir de A a B por dos caminos distintos.', pista: 'Pulsa «Comparar caminos» en «Potencial y energía».' },
        { id: 'choca', txt: 'Haz que la partícula choque con una de las placas.', pista: 'Sube la tensión o lánzala más despacio.' },
        { id: 'proton', txt: 'Lanza un protón hasta la pantalla. ¿Hacia dónde se desvía?', pista: 'Elige «Protón» en la fila de arriba.' },
    ],
});
