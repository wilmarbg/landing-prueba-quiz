# Diseño visual — "Plano de ingeniero"

Audiencia: jóvenes de 16-19 años en Guatemala, 80%+ en móvil, decidiendo
qué carrera estudiar. La experiencia debe sentirse como un INSTRUMENTO
moderno y confiable (algo entre app bien hecha y herramienta técnica),
NO como una landing de marketing ni como "página hecha por IA".

## Concepto rector

El mundo visual sale del propio tema: el plano técnico de ingeniería.
Papel claro de taller, tinta azul de plano, retícula fina de fondo, números
y etiquetas en monoespaciada como anotaciones de un diagrama. Sobrio en la
base, con UN acento cálido que guía la acción.

## Tokens (usar SIEMPRE estos valores vía Tailwind config, nunca hex sueltos)

Paleta (5 colores, no agregar más):
- `papel`   #F5F7FA — fondo general
- `tinta`   #0B1526 — texto principal, botones primarios
- `plano`   #2350F5 — azul de plano: progreso, selección, enlaces
- `retícula` #DCE6F5 — líneas de grid, bordes, fondos de tarjeta seleccionada (al 40%)
- `casco`   #FF7A1C — ÚNICO acento cálido: CTA principal y momentos de logro

Tipografía (Google Fonts, 3 roles):
- Display: **Archivo** (weights 700/800, tracking apretado) — titulares
- Cuerpo: **IBM Plex Sans** (400/500/600) — todo el texto de lectura
- Datos: **IBM Plex Mono** (400/500) — números, etiquetas eyebrow, porcentajes
  de afinidad, contador de progreso ("03 / 10")

Espaciado y forma:
- Radio de esquinas: 12px tarjetas, 8px botones. NO usar rounded-full en cards.
- Sombras: una sola, sutil (`0 1px 3px rgb(11 21 38 / 0.08)`). Sin glow.
- Grid de fondo: retícula fina tipo papel milimetrado (CSS, opacidad baja)
  visible en landing y resultados; da identidad sin pesar.

## Elemento firma (el detalle memorable — invertir esfuerzo aquí)

**La línea de trazo**: el progreso del test es una línea continua estilo
plano técnico que se va "dibujando" de nodo en nodo conforme el estudiante
avanza (un nodo por pregunta, con su número en mono). En la pantalla de
resultados, esa misma línea remata en las barras de afinidad por carrera,
dibujadas como medidores técnicos con su porcentaje en mono. Es la metáfora:
"tu recorrido traza tu plano".

## Motion (poco y con propósito)

- Transición entre preguntas: slide + fade 180ms ease-out. Nada más largo.
- La línea de trazo se anima al avanzar (stroke-dashoffset, ~300ms).
- Las barras de afinidad del resultado se llenan una vez al montar.
- Respetar `prefers-reduced-motion`: si está activo, sin animaciones.
- PROHIBIDO: parallax, partículas, blobs animados, texto que se escribe solo.

## Prohibiciones explícitas (los "tells" de diseño IA)

- NO gradientes morado/rosa ni fondos degradados de hero.
- NO glassmorphism, NO tarjetas semitransparentes con blur.
- NO emojis como íconos de sección. Íconos: SVG inline simples, trazo 1.5px,
  estilo técnico consistente (o ninguno).
- NO hero "Bienvenido a X, la mejor herramienta para...". El hero abre con
  la pregunta del estudiante, ej: "¿Qué ingeniería va con tu forma de pensar?"
- NO numeración decorativa 01/02/03 en secciones que no son secuencia real
  (en el quiz SÍ es secuencia real: ahí la numeración mono es correcta).
- NO fotos de stock ni ilustraciones 3D genéricas de personitas.
- NO layout de 3 columnas de features con ícono+título+párrafo.
- NO copy de relleno: cada texto se escribe para ESTE producto.

## Voz y copy

- Tuteo cercano guatemalteco neutro ("tú"), sin sonar corporativo ni infantil.
- Verbos activos y específicos: "Empezar (toma 5 min)" mejor que "Comenzar ahora".
- Los botones dicen exactamente lo que pasa: "Ver mi resultado",
  "Enviarme la info por WhatsApp".
- Errores con dirección, no con drama: qué pasó y qué hacer.
- Hablar del estudiante, no de la herramienta: "Tu forma de resolver
  problemas se parece a la de un ingeniero en sistemas", no "Nuestra IA
  ha determinado que...".

## Piso de calidad (no negociable)

- Mobile-first: diseñar a 390px primero; desktop es la adaptación.
- Touch targets ≥ 44px. Una pregunta por pantalla en móvil.
- Contraste AA mínimo en todo texto (tinta sobre papel cumple; verificar
  casco sobre papel solo en tamaños grandes).
- Focus visible en todos los elementos interactivos (outline plano, 2px).
- La experiencia completa funciona sin JavaScript pesado: sin librerías de
  animación; CSS y transiciones nativas.

## Autocrítica obligatoria antes de dar por terminada una pantalla

Preguntarse: "¿Esta pantalla podría ser de cualquier producto SaaS genérico?"
Si la respuesta es sí, falta anclarla al concepto de plano técnico o al
contenido real. Quitar un adorno antes de agregar otro.
