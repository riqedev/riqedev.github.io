# riqedev Design System — TAKE 01

> **Marca: hasta el último detalle.** Diseño y construyo software hasta el último detalle.
> **Portfolio, TAKE 01: Engineering through the lens.** El escenario de esta toma es la cámara; la ingeniería es el contenido.

Sistema de marca e interfaz de riqedev. Vive en tres lugares que deben decir lo mismo:

| Dónde | Qué |
| --- | --- |
| `src/index.css` | Fuente de verdad de los tokens (CSS vars + `@theme inline` de Tailwind v4) |
| Este archivo | La versión portable: para el blog, una charla, un CV o cualquier pieza nueva de la marca |
| `riqedev-blog` | Aplica la misma marca y tokens (copiados en `src/styles/globals.css`). Si un token cambia acá, se replica allá |

**En el blog** la cámara es todavía más tenue: metadatos en voz OSD y 404 `NO●SIGNAL`, sin HUD de visor. El blog es del oficio: sin galería de fotos (se retiró el 2026-11-20). El punto de la marca en `--af` (verde operativo); el rojo solo en NO●SIGNAL. Links en `--link`, Inter para leer.

---

## 1. Principios

**De la marca (aplican a todo):** hasta el último detalle. Enrique es ingeniero de software, creativo y detallista; le mueven el diseño en todas sus formas (industrial, arquitectura, moda), la fotografía, la música y las mentes brillantes que cruzan disciplinas, y todo eso entra en lo que hace. Cada decisión, por pequeña que sea, tiene una razón y se nota en el resultado; si un detalle no tiene razón, sobra. TAKE es una toma, en cine y en estudio: cada versión del portfolio puede tener otro escenario sin cambiar la marca. Frase de presentación: "Diseño y construyo software hasta el último detalle." Fuente completa: el design system riqedev en Claude y el repo de la familia `riqe-brand` (kit de riqedev en `docs/riqedev/`).

**Del portfolio (TAKE 01):**

1. **El visor no es el contenido.** Todo lo que rodea al contenido es HUD: tenue, condensado, inmóvil. Si un elemento del HUD llama más la atención que un proyecto, está mal calibrado.
2. **Una señal, un significado.** Cada color de señal tiene exactamente un significado (ver §3). Nunca se usa como decoración.
3. **Un solo momento por vista.** El focus pull del hero es el único movimiento orquestado. El resto responde a la persona (presionar, abrir, filtrar, tocar para enfocar); nada se mueve solo para lucirse.
4. **La cámara es el escenario, tomado con criterio.** El HUD toma del visor de la Sony α6400 solo lo que se reconoce: `● REC` arriba a la izquierda, `RAW` y `AF-C WIDE` arriba a la derecha, lectura de exposición abajo (`(●)  1/2000  F2.8  ±0.0  ISO AUTO`). Batería, resolución, tarjeta y demás indicadores se omiten: cargan sin aportar. Lo que sí aparece se escribe como la cámara: `F2.8`, no `ƒ/2.8`.
5. **Nada de HUD dentro del HUD.** El visor lo pone la vista. El contenido (wordmark, imágenes, cards) nunca lleva esquinas de visor ni recuadros de AF propios.

Referencia de concepto: visor de una Sony α6400 grabando.

### No negociables

**La estética manda sobre el puntaje.** Un cambio que se nota en la estética no se hace para ganar unos puntos de Lighthouse que nadie percibe. Insistir en eso es ser quisquilloso, no cuidadoso. Se corrige lo que una persona sí nota (que el texto se lea, que un lector de pantalla entienda los controles, que la página no tarde de verdad) y lo que no cambia nada visible (un nombre accesible, el nivel de un título, un `robots.txt`). Si la única forma de subir un puntaje es tocar la estética, se documenta el trade-off y se deja como está.

No se tocan por Lighthouse:

- **Los tamaños de instrumento del OSD** (9/10/11px): tags de stack, chips, títulos de tarjeta, metadatos, HUD.
- **El momento hero:** el focus pull del nombre y el rol que entra con un fade junto a él. Se aceptan los ~0.9s que Lighthouse a veces le suma al LCP móvil.
- **Las capturas de proyectos a 960×720:** son la resolución justa para pantallas retina; achicarlas para bajar bytes las deja blandas.

---

## 2. Marca

**Familia riqe (2026-11-20):** riqedev es la rama del oficio de la marca madre **riqe** (`../riqe-brand`). Mismo wordmark R03 en toda la familia; el punto es una **luz de estado**: riqe (la persona) graba, REC rojo; riqedev está **operativo, `--af`**. El rojo `--rec` queda en este sitio solo como situacional del TAKE 01 (REC del HUD, NO●SIGNAL).

**Wordmark (R02, aprobado 2026-11-20; R03, 2026-11-28):** `riqedev` en minúscula + punto redondo en `--af`. Archivo wdth 112, wght 780 (770 con tinta clara sobre oscuro: la irradiación la engorda), tracking −0.04em y kerning de familia `ri` −0.012 · `iq` +0.005 · `ed` −0.010 · `ev` −0.021em. **La tilde de la i es la luz apagada (R03):** el mismo círculo que el punto, en tinta, a la misma distancia de su letra; va dentro del trazo del SVG. El punto mide 0.17em (el grosor del trazo), se centra donde Archivo pone su propio "." (−0.04em tras la `v`) y baja 0.012em bajo la línea base, como las letras redondas. Bajo 120px de ancho, versión chica: tracking −0.02em y punto de 0.19em. `<Wordmark />` (`src/components/shared/Wordmark.tsx`) lo dibuja como SVG con la geometría del kit (`src/lib/brand-geometry.ts`, generado por `riqe-brand` (`npm run riqedev:export`), no se edita a mano), porque el kerning y el peso por tema no se pueden pedir en CSS. `<RecDot />` (0.17em, mismas reglas) queda para titulares en texto vivo como NO●SIGNAL; nunca el glifo "." de la fuente.

**Luz viva (2026-11-28):** el punto es una luz de estado y se comporta como tal. `<Wordmark light>` y `<Monogram light>` reciben `"on"` (encendida, `--af`) u `"off"` (apagada, `--dot-off`); el estado del sitio vive en `src/lib/brand-light.ts` (`BRAND_LIGHT`, hoy `"on"`; `"off"` solo si es verdad que no hay cupo para proyectos). Al pasar de `off` a `on` la luz se enciende en 400ms (`--duration-power-on`, `--ease-out`), como un LED; al montar encendida no anima. En el Home el nombre enfoca con la luz apagada y la luz se enciende al confirmar el foco, junto con el `(●)` y el `REC` del HUD (hasta ahí dice `STBY`): es parte del momento hero, no un segundo momento. Un reenfoque (Touch Focus) no la vuelve a encender. El dock y los archivos estáticos (favicons, og, firma) van siempre encendidos. Con movimiento reducido, encendida y quieta. Reglas completas: `../riqe-brand` (`brand.light`, `docs/2026-11-28-luz-viva-design.md`).

**Monograma:** `r` + punto en `--af` (`<Monogram />`), baldosa `#111111`. En íconos el glifo se recorta a su tinta y ocupa ~70% de la baldosa en 16/32px y ~60% en 180/192px, con el punto a 0.19em (compensación óptica para que sobreviva a 16px), centrado donde Archivo pone su punto tras la `r` (−0.038em). En el dock va a 26/30px para igualar el peso visual de los íconos de 20px. Dock, favicon (`public/favicon*.png`, `favicon.ico`), `apple-touch-icon.png`. Reemplaza al logo del gato con lentes.

**Aire mínimo:** la altura de la `r` a cada lado. Sin marcos propios: el visor ya lo pone la vista.

**No:** mayúsculas, punto cuadrado, la tilde cuadrada de Archivo, el punto en otro color que `--af` (o `--dot-off` apagado), luz con halo o brillo, más de un encendido por página, marcos de visor o recuadros de AF alrededor, contornos, degradados, sombras, itálicas. El rojo REC no va en la marca riqedev ni en adornos (citas, bordes, links): es la luz de riqe y un situacional del TAKE 01.

**Social card:** `public/og.png` (1200×630), generada desde `design/og.html`.

**La frase en el sitio:** el README de Profile cierra con "Diseño y construyo software hasta el último detalle." (EN: "I design and build software down to the last detail."), dicha por él y sin comillas: no es una cita, es la marca. Va como la cita (`>`) de un README renderizado: filo a la izquierda, peso regular, apenas más clara que la prosa y justo después del párrafo. En `font-semibold` y empujada al pie de la ventana competía con "Hola, soy Enrique" como un segundo título (Enrique, 2026-12-06); no hay cursiva porque la Inter itálica no se carga y una sintetizada se ve barata. **La foto se queda:** la regla de no poner foto es de los CV (sesgo en la selección, ATS); en el README de un portfolio la foto es la persona que se presenta, y el logo ya está en el dock, el Home y el favicon. Los hobbies de al lado van como texto plano (los que son link dicen a qué sitio llevan); "Mech Keebs" como tecla que se hundía se probó y Enrique la sacó: parecía un botón que no lleva a ninguna parte.

### Por qué esta marca (decisión 2026-11-17, preset R01 del laboratorio de wordmark, ya retirado)

> Histórico. Los puntos 3 a 5 hablan del punto rojo REC, que desde el 2026-11-20 pertenece a riqe (la persona). En riqedev el punto es `--af`. El razonamiento de forma (círculo dibujado, grosor del trazo, lugar exacto) sigue vigente.

**Diagnóstico.** La marca es de una persona que es ingeniero; la fotografía es un hobby que le da carácter. La cámara funciona como **escenario** del portfolio (el HUD, el REC, el PLAYBACK), pero no puede ser la **identidad**: el wordmark y el monograma viajan solos a GitHub, LinkedIn, el blog, una firma o un favicon, sin HUD alrededor. Si la identidad depende de la cámara, fuera del portfolio dice "fotógrafo/filmmaker", que es justo lo que no se quiere.

**Decisiones recomendadas:**

1. **Minúscula: `riqedev`.** Es un handle (GitHub, blog), y en minúscula se lee como lo que es: una firma digital, cercana y de oficio. La mayúscula expandida se lee como marca de hardware (el grabado de un cuerpo de cámara), que empuja hacia el nicho equivocado. Además la minúscula tiene silueta reconocible (la `q` baja, la `d` sube); en mayúscula la palabra es un bloque uniforme.
2. **Archivo al 112%, peso ~780, tracking −0.04em.** Mantiene la familia del sistema (Archivo ya es la voz OSD), así que la marca y la interfaz son parientes sin ser iguales. Al 125% en minúscula se vuelve gorda y caricaturesca; al 100% se confunde con cualquier grotesca. 112% es presencia sin gritar. Descartadas: Inter (es la letra de la UI, la marca desaparecería), Geist (asociada al ecosistema Vercel), Space Grotesk y Unbounded (muy vistas en portfolios dev), Michroma (retro-cámara, el nicho otra vez), JetBrains Mono con cursor (cliché de "soy dev").
3. **Punto final redondo, en rojo REC.** Es la decisión clave: el punto se lee **primero como puntuación** (seguro, terminado) y solo dentro del portfolio, junto al HUD, se lee **también como el LED de grabación**. Es un guiño, no una declaración: no exige saber de cámaras para funcionar. El cuadrado se descarta porque se lee como píxel y no existe en ningún REC real. El punto se dibuja (círculo de 0.16em, el grosor del trazo) en vez de usar el glifo de la fuente, para que sea idéntico en cualquier contexto.
4. **¿"Nombre + punto de color" está trillado?** El recurso es común. Lo que lo salva acá es que tiene una segunda lectura propia (REC) y que se usa con disciplina: es el **único** rojo de la marca. Si algún día se siente gastado, la versión con punto en tinta mantiene la forma sin el acento. Desde 2026-11-20 el punto es también el concepto: el último detalle de la palabra, del grosor exacto del trazo y en el lugar exacto. Su REC es de la cámara y del estudio de grabación.
5. **Monograma `r.`** en minúscula con el mismo punto rojo. A 16px sigue siendo distinguible (el punto es el ancla), es coherente con el wordmark y reemplaza al logo actual (gato con lentes) sin perder personalidad. Se descartan `R.` (monograma en R mayúscula es de los más vistos) y `RQ` (pierde la señal).
6. **La cámara queda donde está bien:** en el escenario del portfolio (HUD, REC, PLAYBACK, TAKE 01) y como guiño en la foto de Flickr. No en el logo, no en la firma, no en el avatar.

### Descartado: easter egg riQEDev

Se probó destacar las letras q-e-d (*quod erat demonstrandum*) con hover en el nombre, un `∎ q.e.d.` al cierre del `career.log` y una sección en `/system`. Enrique lo sacó (2026-11-17): se siente trillado y su vínculo real es con la demostración matemática, no con la ingeniería. No reintroducirlo.

**README de perfil** (`riqedev/riqedev`): usa el lockup R02 del kit de riqedev en `riqe-brand` (`assets/wordmark-{dark,light}.png`, recortado a la tinta). La social card (`design/og.html`) usa `design/wordmark-dark.svg`, copiado del kit.

---

## 3. Color

Base neutral (shadcn neutral, sin tinte). El 95% de la interfaz son neutros; las señales ocupan puntos, bordes finos y texto corto.

### Neutros

| Token | Nombre | Uso | Dark | Light |
| --- | --- | --- | --- | --- |
| `--background` | Sensor | Fondo de toda vista | `oklch(0.135 0 0)` | `oklch(0.985 0.002 264)` |
| `--card` | Body | Cuerpo de las ventanas, diálogos, dock | `oklch(0.185 0 0)` | `oklch(1 0 0)` |
| `--chrome` | Barra | Barra de las ventanas y barras de estado: más hundida que el cuerpo, para que la pestaña activa se funda con él | `oklch(0.155 0 0)` | `oklch(0.965 0.002 264)` |
| `--muted` | Grip | Superficies secundarias | `oklch(0.269 0 0)` | `oklch(0.96 0 0)` |
| `--border` | Hairline | Bordes, divisores | `oklch(1 0 0 / 10%)` | `oklch(0.9 0 0)` |
| `--muted-foreground` | Gris medio | Texto secundario | `oklch(0.72 0 0)` | `oklch(0.48 0 0)` |
| `--foreground` | Tinta | Texto principal | `oklch(0.985 0 0)` | `oklch(0.16 0 0)` |

### Señales

| Token | Significado | Dónde aparece | Dark | Light |
| --- | --- | --- | --- | --- |
| `--rec` | Grabando / en vivo. Situacional del TAKE 01 | REC del Home, `NO.SIGNAL`, selección de texto | `oklch(0.65 0.23 27)` | `oklch(0.58 0.22 27)` |
| `--af` | Operativo, en curso. **Punto de la marca** | Punto del wordmark y del monograma, ONLINE, `Status: RUNNING`, cursor `> _`, "copiado" | `oklch(0.76 0.13 152)` | `oklch(0.53 0.12 152)` |
| `--info` | Catálogo, archivo, lectura | CATALOG (Work) | `oklch(0.7 0.15 255)` | `oklch(0.55 0.17 255)` |
| `--link` | Canal abierto, transmisión | OPEN FREQUENCY (Contact) | `oklch(0.82 0.11 205)` | `oklch(0.53 0.1 210)` |
| `--warn` | Calibración, atención, sistema | MENU (⌘K), semáforo de las cards al interactuar | `oklch(0.84 0.15 85)` | `oklch(0.55 0.15 70)` |
| `--dot-off` | La luz de la marca apagada (luz viva) | Solo el punto de `<Wordmark />`/`<Monogram />` con `light="off"`; nunca texto | `oklch(0.34 0 0)` | `oklch(0.82 0 0)` |

Los semáforos de ventana (`WindowDots`) usan rec/warn/af, pero solo al interactuar con la card; en reposo son grises. En táctil (`no-hover:`, `(hover: none)`) no hay hover ni foco al tocar: van siempre en color.

### Texto del HUD

| Token | Uso |
| --- | --- |
| `--hud-strong` (oscuro 75% · claro 82%) | Etiqueta principal del HUD, valores activos |
| `--hud` (oscuro 58% · claro 68%) | Estado, labels de sección |
| `--hud-faint` (oscuro 46% · claro 57%) | Metadatos, valores en reposo |

Antes el HUD usaba `/40` y no se leía. **Todo token que se pinta como texto pasa 4.5:1 sobre `background` y `card` en los dos temas** (WCAG AA; el HUD mide 10–12 px, así que no aplica la excepción de texto grande). `--hud-faint` daba 3.1:1 en claro y 3.9:1 en oscuro, con la regla de usarlo solo en metadatos no esenciales; no se cumplió (el © del blog, los `[01]` de Contact) y Lighthouse lo marcó. El 2026-11-25 se subió hasta el mínimo (4.5 y 4.5) y en claro `--hud`/`--hud-strong` subieron para mantener los escalones (11.3 / 6.7 / 4.6). Lo verifica `tests/test_contrast.py` en riqe-brand: un tono nuevo o cambiado se prueba ahí antes de usarlo. `--link` y `--warn` claros se oscurecieron el 2026-11-20 para pasar 4.5:1 (4.79 y 4.78).

### Sintaxis

`--syntax-key`, `--syntax-string`, `--syntax-punct`, `--syntax-comment`. Tienen variante light propia (los amarillos/verdes fijos de antes desaparecían sobre blanco). También colorean el tipo de archivo en la pestaña de cada ventana, como lo haría un editor: `{}` en `--syntax-punct` para JSON, `#` en `--info` para Markdown (lectura), `›_` en `--af` para el career.log (un proceso en curso), `⇄` en `--link` para transmission.log (canal abierto).

### Escena

El fondo es una escena, no un color: `scene-light` (luz principal que cae desde arriba + viñeta del lente) y `scene-grain` (grano del sensor, ruido estático en `overlay`), en `Viewfinder`. Tokens `--scene-key`, `--scene-vignette`, `--scene-grain` por tema. **Solo en el fondo:** las ventanas quedan lisas encima, y esa diferencia de material (escena con grano, ventanas planas) es la profundidad. Antes todo era el mismo gris plano y se leía chato.

**Regla:** ningún componente usa colores de paleta crudos (`red-500`, `zinc-400`, `emerald-500`). Si hace falta un color nuevo, primero se agrega como token con un significado.

---

## 4. Tipografía

Tres familias, cada una con un trabajo. Todas self-hosted vía Fontsource (sin CDN).

| Rol | Spec | Uso | Clase |
| --- | --- | --- | --- |
| **Display** | Archivo · wdth 112 · wght 780 (770 en oscuro) · tracking −0.04em · leading 0.9 | Titulares de marca en texto vivo (NO●SIGNAL, TAKE 01); el wordmark va como SVG. Una vez por pantalla. | `.display` |
| **Heading** | Inter · wght 600 · tracking-tight · opsz auto | Títulos de sección y proyecto | `font-semibold tracking-tight` |
| **Body** | Inter · wght 400 · leading-relaxed · máx. 64ch · negritas 600 | Prosa y UI | (default, `font-sans`) |
| **OSD** | Archivo · wdth 84 · wght 540 · tracking 0.08em · mayúsculas · tabular-nums | HUD, etiquetas, chips, botones de sistema | `.osd` |
| **Mono** | JetBrains Mono · wght 400–700 | Código, logs, nombres de archivo, datos | `font-mono` |

**Por qué así:** en la primera pasada del upgrade todo era Archivo y en párrafos largos se veía "manchado" (grotesca de titular, formas anchas, negritas pesadas, líneas de ~110 caracteres). Ahora Inter, diseñada para pantalla y cercana al SF Pro del sistema, carga todo lo que se lee. Archivo queda solo para las dos voces de marca, donde su eje de ancho aporta carácter: expandida (grabado del cuerpo de la cámara) y semicondensada (OSD del visor).

### Escala

| Token | px | Uso |
| --- | --- | --- |
| `text-[9px]` | 9 | Tags de stack sobre las capturas, `RAW`, `Kbd` |
| `text-[10px]` | 10 | OSD del HUD (mobile), chips, botones de sistema |
| `text-[11px]` | 11 | OSD del HUD (desktop), títulos de tarjeta, mono secundaria |
| `text-xs` | 12 | Logs, metadatos, controles del dock, skip link |
| `text-sm` | 14 | UI, botones |
| `text-base` | 16 | Prosa |
| `text-2xl` / `3xl` | 24 / 30 | Headings |
| `.display` | 7.5–14vw | Wordmark del hero |

Headings con `text-wrap: balance`, párrafos con `text-wrap: pretty` (global en `index.css`).

**Los tamaños de instrumento (9/10/11px) son de la estética y no se tocan por Lighthouse** (ver "No negociables", §1). En móvil Lighthouse pide ≥60% del texto en 12px+ y Work y Contact no llegan (Buenas prácticas 96): se acepta. Se probó subir el OSD de contenido a 12px en móvil (`text-osd-*`, 2026-11-25) y se revirtió el mismo día: las tags de stack perdían el carácter de instrumento. Donde no cambia nada visible sí se sube a 12px: el botón de idioma del dock y el skip link.

---

## 5. Componentes

| Pieza | Archivo | Notas |
| --- | --- | --- |
| `Viewfinder` | `shared/Viewfinder.tsx` | El visor: grid técnico + borde con esquinas. Montado **una vez** en App: no parpadea entre rutas |
| `HUDFrame` | `shared/HUDFrame.tsx` | Escena de cada vista. Slots `header`/`footer` (el HUD, fuera del fade: sus valores saltan al cambiar de ruta) + contenido con el corte de ruta (opacidad 150/100 ms, sin blur). Enfoca el h1 al navegar |
| `HUDHeader` / `HUDFooter` | `shared/HUDBar.tsx` | Props: `label`, `status`, `signal`, `live`, `center`, `right`. El footer se oculta en mobile (lo tapaba el dock) |
| `SignalDot` | `shared/hud.tsx` | Solo `live` (REC, ONLINE) pulsa. `standby`: punto apagado (`STBY` antes de grabar) |
| `ViewfinderCorners` | `shared/hud.tsx` | Esquinas de visor; `thick` para el AF |
| `FocusPull` | `shared/hud.tsx` | El momento del hero: el sujeto entra desenfocado (blur 10px) y queda nítido en 800ms. El sujeto es el plano entero: nombre **y** rol desenfocan y enfocan juntos (antes el rol entraba nítido mientras el nombre seguía borroso, y ópticamente no cuadraba); el HUD queda nítido encima, como el OSD. `refocus` vuelve a buscar foco (blur 5px y vuelta en 450ms) |
| `FocusFrame` | `shared/hud.tsx` | Touch Focus de la α6400: al tocar o hacer clic en la escena del Home, el cuadro de foco aparece en ese punto, se cierra al confirmar y se va. El `(●)` vuelve a `( )` mientras busca. El cursor en cruz lo insinúa. Nunca sobre un control, nunca durante el momento de entrada. Es del visor, no del contenido: no rodea al nombre por sí solo |
| `FocusIndicator` | `shared/hud.tsx` | `( )` mientras enfoca, `(●)` al confirmar. Vive en la lectura de exposición del HUD, en color tinta |
| `Chip` | `shared/hud.tsx` | Filtro/toggle con `aria-pressed`. Activo = invertido (tinta sobre sensor) |
| `Kbd` | `shared/hud.tsx` | Atajos: `1–4` en el dock, `⌘K` menú, `←/→` en el modal |
| `Cursor` | `shared/hud.tsx` | Cursor de terminal `_`: parpadea encendido/apagado (`animate-blink`), sin fundido. Quieto con movimiento reducido |
| Diálogos | `ui/dialog.tsx` | Entran en 200 ms y salen en 150 ms con `--ease-out`, desde 0.96. Al cerrar, el foco vuelve a lo que abrió el diálogo. `animated={false}` para el MENU |
| `CommandMenu` | `layout/CommandMenu.tsx` | MENU (⌘K o botón del dock): secciones, proyectos, canales, tema. cmdk vía shadcn `command` adaptado. Sin animación al abrir ni al cerrar. Es una ventana más (filo y sombra de `.window`, barras en `--chrome`). La barra de arriba dice `MENU` y cuántas filas quedan (`5/19`); el buscador es el `Prompt` con la carpeta de la sección actual (`~/work ❯`). Cada proyecto lleva su miniatura y la llave si es privado. La fila elegida tiene un filo con la señal de lo que abre (`info` archivo, `link` canales, `warn` sistema; las secciones, neutro). El pie dice qué hace Enter con la fila elegida y adónde lleva (`cd ~/profile`, `PLAYBACK 100-0003`, `linkedin.com ↗`, `dark → light`). La lista es un `ScrollArea fade`. En táctil, filas de 44 px sin preselección y buscador a 16 px (iOS no hace zoom). El filtro ignora tildes y descarta coincidencias bajo 0.2: cmdk 1.1 no reordena los grupos, y una letra suelta en el Archivo le ganaba a un acierto en Sistema |
| `TerminalCard` + `WindowBar` + `WindowDots` | `shared/TerminalCard.tsx` | Ventana a la manera de Warp: barra hundida (`--chrome`), semáforos grises en reposo (en color siempre en táctil) y la **pestaña activa** que se funde con el cuerpo (`glyph` = tipo de archivo con su color, `title` en mono). `meta` a la derecha: metadatos con sentido (`uptime 3y 4m`, `8 files`, el número de archivo `100-0003` en Work), nunca un botón que repita otro. `enter` (entrada solo la primera visita), `pressable` (se hunde a 0.985) |
| `Prompt` | `shared/TerminalCard.tsx` | Prompt con chip de carpeta (`~/career`) y `❯` en `--af`, antes de un comando resaltado (comando en `--syntax-string`, flags en `--syntax-punct`) o solo con el cursor cuando la terminal queda a la espera |
| `Terminal` (career.log) | `ui/terminal.tsx` | Bloques de Warp: cada trabajo es un bloque con fechas, duración y estado arriba; el que sigue en curso lleva filo y tinte `--af` y `RUNNING`. `tail -f` sigue escuchando, así que al final no hay prompt sino el cursor donde llegaría la próxima línea. Tipea una vez por sesión (`played`) |
| Editor (package.json) | `views/Profile.tsx` | Números de línea, guías de sangría, arreglos en una línea lógica con ajuste suave y barra de estado. La línea bajo el puntero se resalta y la barra dice `Ln 5, Col 5`. JSON válido: sin comentarios ni comas colgando |
| `ScrollArea` | `ui/scroll-area.tsx` | Columna flex con el viewport en `flex-1` (nunca `height: 100%`: dentro de algo con solo `max-h` no resuelve y el contenido quedaba cortado sin scroll). La barra se ve siempre que haya qué recorrer. `fade` difumina el borde que corta contenido (arriba y abajo); `hint` suma la pastilla `MORE ↓` en la esquina inferior mientras queda contenido abajo |
| `ProjectModal` | `shared/ProjectModal.tsx` | Modo PLAYBACK: contador `100-0001 / 0008` (`lib/playback.ts`), navegación ←/→ instantánea, deslizar la captura cambia de toma. Se abre desde la card con View Transition: el encuadre viaja de la card al modal y vuelve al cerrar. **El panel es 4:3, como las capturas, y el modal mide lo que la toma** (lg+): ancho `min(960px, 80dvh·4/3, 92vw − columna)`, la columna de info en absoluto toma ese alto y recorre lo que no cabe. Tope 960px, la resolución de las capturas. Antes el alto salía de 72vh: en 2K la toma ocupaba la mitad del panel, con franjas negras de 250px. Bajo lg, apilado (captura arriba, tope 45dvh). **El OSD va en una franja negra sobre la toma, no encima** (como la pantalla de información de la α6400 en reproducción): en las capturas que son un pantallazo del sitio (sin el fondo de Shots) el `PLAYBACK` caía sobre el título de la app y no se leía ninguno; una viñeta oscura solo lo atenuaba y sobre un header claro se veía como mancha. Nada encima de la captura: ni velo ni tags (repetían el Stack de al lado). Ventana del sitio (`--window-border`, `--shadow-window`). Capturas siempre a color |
| Vista índice (Work) | `views/Work.tsx` | Miniaturas en 4:3, la proporción de las capturas (960×720): la toma entera, sin recorte, en cualquier ancho. Se recorre con las flechas como con el dial (← → de a una, ↑ ↓ de a una fila, Inicio/Fin), sin animación. **Llave** (`isProtected`) en la barra de la card y en el OSD del PLAYBACK cuando el proyecto no tiene demo ni repo público, como las tomas protegidas de la α6400 |
| `NotFound` (404) | `views/NotFound.tsx` | NO●SIGNAL sobre la carta de ajuste SMPTE completa y fiel (siete barras al 75% con el gris primero, barras invertidas, −I / blanco / +Q / PLUGE) al 4–6% de opacidad; sus colores son datos de la carta, no paleta. Muestra la ruta pedida tal cual (un error de tipeo se ve) y, si se parece a una sección (alias en español como `/proyectos` o un tipeo de hasta 2 letras), su botón `Go to Work` va primero, relleno; "Rec from start" queda como secundario |
| `BioPopup` | `shared/BioPopup.tsx` | README.md completo, Radix Dialog (focus trap, Escape). Una sola entrada: el botón "README completo" del card (la barra de la ventana no lleva otro "expandir": dos botones para lo mismo). Empieza como el card (foto, "Hola, soy Enrique", rol): es el mismo archivo abierto entero. Prosa sin negritas (eran 18: con todo destacado no destacaba nada) y sin citas propias ni cursiva (la Inter itálica no se carga). Un paso más grande en 2xl |
| Contact | `views/Contact.tsx` | `open --channels` y los canales como salida (filas de bloque: filo `--link` al pasar o enfocar). **Si la fila se ilumina entera, se toca entera:** el link principal (Send/Open) se estira sobre la fila con un `::after`; Copy queda encima (`z-10`) y no abre el correo. El link estirado no lleva `.pressable` (al escalar, su `::after` se encogía y el clic se perdía); la presión la muestra la fila. El footer del HUD sintoniza el canal bajo el puntero o con foco (`CH 02 / LINKEDIN`), como el número de archivo en Work. Al pie, el prompt a la espera y, a la derecha como el RPROMPT de zsh, la hora local de Temuco con su desfase (`useLocalTime`, se actualiza al cambio de minuto) |
| Íconos de marca | `icons/brand.tsx` | GitHub/LinkedIn en SVG (lucide 1.x eliminó los de marca) |

### Radios

`2px` (`rounded-xs`) en chips y etiquetas del HUD (piezas de instrumento), `8px` (`rounded-md`) en botones, `14px` (`rounded-xl`) en ventanas: cards y diálogos (MENU, PLAYBACK, README completo son ventanas del sitio, con `--window-border` y `--shadow-window`), `18px` (`rounded-2xl`) solo en el dock, la única superficie flotante translúcida. Base `--radius` 10px; el blog usa la misma escala.

### Layout

- Zonas reservadas: `pt-24` para el HUD, `pb-28` para el dock.
- **En pantalla compacta solo el HUD y el dock quedan fijos.** Teléfono, o cualquier ventana de 700px de alto o menos (variante `compact:`): el título y los filtros de una vista se desplazan con su contenido. Fijos, en un iPhone dejaban al rollo de Work con menos de la mitad del alto y una card a la vez.
- **Ninguna ventana se estira más que su contenido.** En Profile (lg) la grilla tiene dos filas: arriba README y career.log (la fila toma el alto del más largo), abajo package.json y licenses con el resto; la grilla tiene alto tope (`max-h-208`, `max-h-240` en 2xl) y queda centrada. En una pantalla 2K hay aire alrededor de la composición, no medias ventanas en blanco. Sobre 1536px (`2xl`) la tipografía de las ventanas sube un paso: el 14" (1512px) no cambia.
- Viewport: `h-dvh`, nunca `h-screen`.
- Targets: 1512×982 (MacBook Pro 14") y 390×844.

### Elevación

Las ventanas usan la utilidad `.window`: cuerpo plano `--card`, filo de 1px (`--window-border`) y sombra en capas (`--shadow-window`, `--shadow-window-hover` al hover). En dark mode la sombra incluye un filo de luz interior de 1px arriba y un anillo negro que separa la ventana de la escena. **Sin degradados en el fondo:** el brillo superior (`--sheen`) se probó y se quitó porque con varias cards en pantalla cada una sumaba una banda y el conjunto se veía sucio. Tampoco velos `from-card` sobre el contenido: el corte inferior de un scroll se hace con `<ScrollArea fade>`, que difumina solo mientras queda contenido y desaparece al llegar al final. Elementos dentro de una card (tiles, filas) van sin relleno propio: borde fino o nada, para no apilar cajas.

### Materiales

El dock es la única superficie translúcida: `bg-card/75 backdrop-blur-xl backdrop-saturate-150`, con el mismo filo (`--window-border`) y sombra (`--shadow-window`) que las ventanas. Con `prefers-reduced-transparency` pasa a sólido (`[data-material]`).

**El dock no se mueve bajo el puntero.** La magnificación de Magic UI se quitó (2026-12-06): ensanchaba los huecos sin agrandar los íconos (el dock pasaba de 443 a 491 px y los íconos se corrían hasta 17 px mientras se apuntaba). Un blanco que se mueve hace errar el clic, y la versión "de verdad" (íconos que crecen) es el adorno más visto de los portfolios con Magic UI. Responde con un recuadro de hover estable (`foreground/6%`, igual en los dos temas) y la presión de `.pressable`. Todos los glifos a 20px en md (el sol/luna del tema estaba en 16).

---

## 6. Movimiento

| Token | Valor | Uso |
| --- | --- | --- |
| `--ease-out` / `EASE_OUT` | `cubic-bezier(0.23, 1, 0.32, 1)` | Entradas, presión, todo lo que responde a la persona |
| `--ease-in-out` / `EASE_IN_OUT` | `cubic-bezier(0.77, 0, 0.175, 1)` | Movimiento en pantalla (círculo del cambio de tema) |
| `DURATION.press` | 160ms | `.pressable`: `scale(0.97)` en `:active` |
| `DURATION.ui` | 200ms | Tooltips, chips, filas |
| `DURATION.modal` | 280ms | Entrada de cards y contenido |
| Diálogos (CSS) | 200 / 150ms | Entrada y salida de `ui/dialog.tsx`, `--ease-out`, escala desde 0.96 |
| `DURATION.routeIn` / `routeOut` | 150 / 100ms | Cambio de ruta en `HUDFrame`, solo opacidad |
| `DURATION.hero` | 800ms | Focus pull. Uno por vista. |
| `--duration-power-on` | 400ms | Encendido de la luz de la marca (transición de `fill`), al confirmar el foco del hero |
| `animate-blink` | 1s, `steps(1)` | Cursor de terminal: encendido y apagado, sin fundido |
| `SPRING` | crítico, `visualDuration` 0.35 | Reacomodos que muestran qué cambió (filtro de Work), deslizar en PLAYBACK |
| `SPRING_POINTER` | crítico, `visualDuration` 0.2 | Lo que sigue al puntero. Hoy sin uso visible: el dock ya no se magnifica |
| `PRESS_SCALE` | 0.985 | Presión de superficies grandes (cards). Los botones usan 0.97 (`.pressable`) |
| PLAYBACK (View Transition) | 360 / 260ms | La captura viaja card → modal con `--ease-drawer`; la raíz funde con `--ease-out` |

Los tokens viven en `src/index.css` (CSS) y `src/lib/motion.ts` (motion/react).

**Reglas:**
- Salir es más rápido que entrar. Nada aparece desde `scale(0)`: mínimo 0.95 + opacidad.
- **El visor nunca se corta.** Al cambiar de sección solo el contenido hace el corte; el grid, las esquinas y el HUD no bajan de opacidad. Los valores del OSD cambian de golpe, como en la cámara al cambiar de modo.
- **Una vez por sesión.** El focus pull, el tipeo del career.log y las entradas con stagger ocurren la primera vez que se visita la sección en la carga de la página (`useFirstVisit`). Al volver con el dock o con 1–4, todo ya está en su lugar. Recargar vuelve a empezar.
- **Tocar es enfocar.** En el Home la escena es la pantalla de la cámara: un toque o un clic reenfoca en ese punto (`FocusFrame` + `FocusPull refocus`). Responde a la persona, así que no cuenta como segundo momento; la luz de la marca no se vuelve a encender. Con movimiento reducido el cuadro aparece y confirma sin desenfoque.
- **El HUD responde a lo que se mira.** En Work, la toma bajo el puntero o con foco muestra su número de archivo en el footer (`100-0003 / 0008`), como la vista índice de la cámara; en Contact, el canal (`CH 02 / LINKEDIN`); en package.json, la barra de estado dice `Ln, Col`. Cambia de golpe, sin animación, y solo con puntero fino (en táctil quedaría pegado).
- **View Transitions con nombre de tipo.** Cada una marca `<html>` con `vt-<tipo>` (`lib/view-transition.ts`) para que su CSS no pise al de otra: el tema anula el fundido de la raíz y revela con un círculo; el PLAYBACK funde la raíz y hace viajar la captura. Sin soporte o con movimiento reducido, el modal entra con su zoom normal.
- Las acciones de teclado (1–4, ⌘K, ←/→) no animan la lista ni el contenido. El MENU ⌘K tampoco anima al abrir ni al cerrar: se usa muchas veces y con teclado. Va centrado en la pantalla con la lista de alto fijo, para que no salte mientras se filtra.
- **PLAYBACK:** viaja la toma (4:3 en la card y en el modal: una escala pura, sin deformar). La franja del OSD y la columna de info llegan con el fundido del modal; las tags de la card se funden en el viaje. Ya no hay velo sobre la captura que pudiera aparecer de golpe al final.
- Nada de curvas sueltas: todo sale de `--ease-out` / `EASE_OUT` (o `--ease-in-out` para movimiento en pantalla). Ni `"easeOut"` de motion ni el `ease` por defecto de tw-animate, ni `transition-all`.
- Stagger de 30–80ms, no uniforme (`stagger(i)`).
- **El texto principal de la vista no espera a otra animación.** Lighthouse toma como LCP el bloque de texto más grande (en el Home, el rol bajo el nombre), y un elemento con opacidad 0 no cuenta hasta que aparece: encadenarlo con `delay` detrás del focus pull subió el LCP móvil ~0.9s. Entra junto con el momento hero; `delay` y stagger, solo para lo secundario.
- Tooltips: un solo `TooltipProvider` por grupo (350ms de delay, los vecinos abren al instante).
- Con `prefers-reduced-motion`: sin desplazamientos, pulsos ni desenfoque; el foco aparece ya confirmado. El PLAYBACK no viaja desde la card. (El dock ya no se magnifica en ningún caso.)

---

## 7. Voz

- **La cámara y el código hablan en inglés, siempre.** HUD, estados, chips y botones del visor (`REC`, `CATALOG`, `NO SIGNAL`, `Copy`, `Prev`), nombres de archivo (`career.log`, `package.json`), claves de log (`Details:`, `Status:`) y tags de stack. Es la convención del rubro y no se traduce.
- **Lo que se lee como frase va en el idioma del lector (ES/EN).** Bio, descripciones de proyectos, valores del career.log, títulos de sección, el menú ⌘K, `aria-label`s y textos para lectores de pantalla. Selector `ES/EN` en el dock y en el menú; detecta el idioma del navegador, recuerda la elección (`portfolio-locale`) y actualiza `<html lang>`. Implementación en `src/lib/i18n.ts`: diccionarios `Localized<T>` junto a cada componente, sin librerías.
- **El nombre accesible contiene el texto visible** (WCAG 2.5.3). Un botón que muestra `ES` se llama "ES, cambiar idioma a English", no "Cambiar idioma a English". En una tarjeta clickeable el nombre sale de su contenido (título + tags) y lo extra va en un `sr-only` al final; un `aria-label` que reemplaza el contenido falla.
- **Cada vista tiene un h1**, visible o `sr-only` si la vista no lleva título (Profile, Contact), con `tabIndex={-1}`. Al llegar por navegación, `HUDFrame` le pasa el foco: el lector de pantalla anuncia la sección y el Tab sigue desde el contenido. Al cerrar un diálogo, el foco vuelve a lo que lo abrió.
- **Títulos sin saltos de nivel.** Bajo el h1 de una página va h2, no h3, aunque se vea como h3: el nivel se elige por la estructura y el tamaño por la clase (`PostRow` recibe `heading`). En los posts del blog las secciones son `##` y las subsecciones `###`.
- **Enrique habla en primera persona**, con verbos simples, en los dos idiomas. Texto nuevo: escribir las dos versiones a la vez.
- Sin frases de marketing ("elevar", "potenciar", tríadas). Si una frase podría estar en cualquier portfolio, se reescribe.
- Em-dash solo en copy del HUD/marca (`// 2022 — present`). En prosa nueva, no.
- **Título de la pestaña: `Página – sitio`** (2026-12-07, vale para portfolio, blog y demos). **Orden** (la convención, WCAG 2.4.2): primero lo que identifica la página, después el sitio; con varias pestañas el navegador corta por la derecha y el lector de pantalla anuncia el título desde el inicio. **Separador:** raya corta (en dash, U+2013) con un espacio a cada lado: es el signo tipográficamente correcto para separar; el guion `-` es de palabra compuesta (aunque sea el más común, en una marca que cuida el último detalle no corresponde), y tampoco `|`, `—`, `//`, `·` ni emoji. Si un nombre de producción llevara guion, se cambia el nombre, no la regla. La página se nombra como su h1 o su ítem del menú, en el idioma de la página (en el portfolio los nombres de sección son identificadores: `Profile`, `Work`). El Home lleva el nombre del sitio, más el rol solo si el nombre no dice qué es: `riqedev – Software Engineer` (portfolio), `riqedev blog` (blog). Un artículo usa su título completo: `Mi entorno de desarrollo con IA: Claude Code, contexto y menos tokens – riqedev blog`. 404: `No signal – riqedev` / `Sin señal – riqedev blog`. `og:title` sigue la misma regla.
- Nunca se exponen datos crudos de contacto en la UI: nombre de plataforma + acción.
