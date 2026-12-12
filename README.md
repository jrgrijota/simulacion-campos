# Campos: gravedad y electricidad

Escena interactiva de [SimulaCiencia](https://simulaciencia.es) para 1.º y 2.º de Bachillerato. La gravedad y la electricidad se dibujan con el mismo lenguaje: campo en verde menta, fuerza en amarillo, equipotenciales en naranja, carga + roja y − azul, siempre con su signo.

- **El mapa del campo**: cargas (eléctrico) o masas (gravitatorio) que se arrastran desde una bandeja, líneas de campo calculadas de verdad y en número proporcional a la carga (4 por nC; 20 por masa terrestre), rejilla de vectores, equipotenciales y un punto de medida con mango que dibuja la aportación de cada fuente y su suma (también en el papel de la derecha). «Soltar carga de prueba» enseña que una carga soltada no sigue su línea de campo. En gravitatorio abre con la Tierra sola y el punto de medida en la EEI (8,7 N/kg).
- **Potencial y energía**: mapa de color del potencial (la misma escala en los dos campos, V = 0 muy lejos), equipotenciales rotuladas, gráfica del corte por una recta y trabajo de A a B por dos caminos («Comparar caminos»). En gravitatorio, la Tierra y la Luna a su distancia real (dibujadas ×3), con el punto neutro (g = 0, V = −1,28 MJ/kg) y la marca de L1.
- **Lanzar en el campo**: tubo de rayos catódicos con placas de 10 cm separadas 4 cm, pantalla fluorescente, electrón, protón o partícula α, tensión y velocidad, vectores E y F, gráfica vᵧ-t y el recuadro «Lo mismo con g».

Datos y constantes con su fuente en `js/fisica.js`; líneas, equipotenciales y mapa de potencial en `js/campo.js`.

Parámetros de la dirección: `modo=mapa|potencial|lanzar`, `campo=e|g`; en el mapa `fuentes=una|opuestas|iguales|tres` (gravitatorio: `tierra|luna|dos|tres`), `cargas=4,-2`, `masas=1,0.0123`, `lineas=0`, `rejilla=0`, `equi=1`; en potencial `mapa=0`, `equi=0`, `lineas=1`, `r=6771` (km); en lanzar `particula=electron|proton|alfa`, `v=0…400`, `vel=…`, `g=0`; y `ritmo=0.25`, `pausa=1`, `retos=1`, `tema=…`.

Usa la plantilla común de escenas de SimulaCiencia (`escena-comun`, `arranque-comun`, `dibujo-comun`, `retos-comun` y `sello.js`, sin modificar).

Licencias: código MIT ([LICENSE](LICENSE)); contenido CC BY-SA 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
