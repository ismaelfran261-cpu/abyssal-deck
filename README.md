# Abyssal Deck

Roguelike de cartas para navegador, basado en las reglas de Scoundrel. Antes se llamaba Naipes del Abismo, y por eso el proyecto de Firebase, la dirección web y la clave de guardado (`naipes-abismo`) conservan ese nombre. No los cambies: los jugadores perderían su progreso.

- Juego: https://naipes-del-abismo.web.app/
- Panel de estadísticas y comentarios, solo para las cuentas autorizadas: https://naipes-del-abismo.web.app/panel/

## Qué hay en cada sitio

| Ruta | Contenido |
|---|---|
| `public/index.html` | El juego completo: estilos, sonido, efectos, reglas, dibujos y pantallas. No hay paso de compilación. |
| `public/panel/index.html` | El panel. |
| `public/panel/lib/` | Copia local del SDK de Firebase 13.5.1. No se edita. |
| `firestore.rules` | Quién puede leer y escribir en la base de datos. |
| `firebase.json` | Configuración de la web y del acceso con Google. |
| `publicar.mjs` | Publica la web. |
| `pruebas/` | Servidor local, base de datos de prueba y pruebas automáticas. |

Dentro de `public/index.html`:

- Entre `/*ENGINE*/` y `/*END*/` están las reglas, sin nada de pantalla. El simulador lee solo ese bloque.
- `IC` contiene los iconos de objetos y reliquias; todo objeto o reliquia nuevo necesita el suyo. `frasco` existe como objeto y como reliquia: para reliquias se usa `icR`.
- `EST` envía estadísticas y comentarios. `NUBE` guarda el progreso entre navegadores.
- `TUT` es el tutorial: una partida guiada que arranca sola la primera vez, con cartas y puertas fijas que usa las reglas de verdad. Los pasos y sus textos están en la lista `P`. No cuenta para estadísticas, rangos ni nube. Si cambias las reglas, revisa que sus textos sigan siendo ciertos.
- Lo que llega de la nube pasa por `sano()`, porque termina en `innerHTML`. No lo quites: evita que un guardado ajeno ejecute código.

## Ver el juego en tu computadora

Hace falta [Node 22 o posterior](https://nodejs.org/).

```
npm install
npm run servidor
```

Abre http://127.0.0.1:5001/ para jugar sin base de datos.

Para probar también comentarios, estadísticas y guardado, hace falta Java 25 o posterior. En otra terminal:

```
npm run emulador
```

y abre http://127.0.0.1:5000/. Los datos son de prueba: nunca llegan a la base real.

## Pruebas

Con el servidor y el emulador en marcha:

```
npx playwright install chromium
npm run prueba
```

Cada línea debe empezar por `OK`. La prueba de nube deja dos avisos «no se pudo abrir» al final: son del guardado dañado que prueba a propósito.

Para el tutorial basta el servidor, sin emulador: `npm run tutorial` lo juega entero en tamaño de móvil y de computadora.

Si tocas las reglas del juego, mira el equilibrio con `npm run equilibrio`: juega 40 partidas por héroe, tarda cerca de un minuto y muestra el porcentaje de victorias.

## Trabajar en equipo

1. Crea una rama: `git switch -c nombre-del-cambio`
2. Haz el cambio y pásale las pruebas.
3. Súbela con `git push -u origin nombre-del-cambio` y abre un pull request.
4. El dueño del juego lo revisa. Solo entra en `main` cuando lo aprueba.

## Publicar

`npm run publicar` cambia la web que usan los jugadores; `npm run publicar -- --reglas` cambia además los permisos de la base de datos. Solo publica el dueño del juego. Requiere acceso al proyecto `naipes-del-abismo` en Firebase y haber entrado con `npx firebase login`.

Los correos que pueden abrir el panel no están en el repositorio. Para publicar las reglas, crea un archivo `cuentas.json` con la lista: `["correo1@gmail.com", "correo2@gmail.com"]`. Git lo ignora.

## Reglas de diseño acordadas

- La dificultad sube con más cartas por sala, nunca subiendo el valor de los monstruos.
- Los élites y los jefes siempre dan un objeto; el de los jefes se elige entre 3.
- Las puertas solo dan una pista, nunca el efecto.
- Un cofre sin abrir nunca revela si es un mímico, tampoco en la vista del mazo.
- Todo lo que se muestra lleva un subtítulo con su tipo: arma, objeto, reliquia, habilidad.

## Privacidad

Este repositorio es público. No subas correos, contraseñas, claves ni datos de jugadores.
