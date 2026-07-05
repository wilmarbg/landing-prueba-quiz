import type { Question } from '@/types/quiz';

// Contenido del test — v2 (solo copy).
// REGLA DE ORO DE ESTA VERSIÓN: los IDs de preguntas y opciones son
// IDÉNTICOS a v1. Solo cambian textos (title, helper, label). La matriz
// de scoring apunta a IDs, así que el scoring NO se ve afectado.
// Cambios v2: escenarios más vivos y guatemaltecos, retos con narrativa
// (r1 además lleva diagrama SVG en la UI), sin tocar la Q6 sensible.

export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    kind: 'question',
    order: 1,
    eyebrow: 'PREGUNTA 01',
    title: '¿Qué te emocionaría más construir con tus propias manos (y tu cabeza)?',
    options: [
      { id: 'q1_app', label: 'Una app o un videojuego que miles de personas usen a diario' },
      { id: 'q1_robot', label: 'Un robot o un dron que se mueva y decida por sí solo' },
      { id: 'q1_red', label: 'La red que lleva internet a toda una ciudad sin caerse' },
      { id: 'q1_fabrica', label: 'El sistema que hace que una fábrica produzca el doble, sin errores' },
      { id: 'q1_dispositivo', label: 'Un dispositivo electrónico nuevo, diseñado desde el circuito' },
    ],
  },
  {
    id: 'q2',
    kind: 'question',
    order: 2,
    eyebrow: 'PREGUNTA 02',
    title: '¿En cuál de estas actividades se te iría el tiempo sin darte cuenta?',
    options: [
      { id: 'q2_programar', label: 'Resolviendo un reto de lógica o de código hasta que por fin salga' },
      { id: 'q2_armar', label: 'Desarmando un aparato para ver qué tiene adentro (y volverlo a armar)' },
      { id: 'q2_organizar', label: 'Organizando a tu grupo para ganar un proyecto o una competencia' },
      { id: 'q2_optimizar', label: 'Descubriendo por qué algo se traba —una fila, un trámite— y arreglándolo' },
      { id: 'q2_conectar', label: 'Configurando que todos los aparatos de tu casa se hablen entre sí' },
    ],
  },
  {
    id: 'r1',
    kind: 'challenge',
    order: 3,
    eyebrow: 'RETO 01',
    title: 'Mira el diagrama: tres engranajes conectados en fila. Si el primero gira a la derecha (sentido horario), ¿hacia dónde gira el tercero?',
    helper: 'No hay trampa: sigue el movimiento engranaje por engranaje.',
    options: [
      { id: 'r1_horario', label: 'A la derecha (horario), igual que el primero' },
      { id: 'r1_antihorario', label: 'A la izquierda (antihorario), al revés que el primero' },
      { id: 'r1_nogira', label: 'Se traba y no gira' },
    ],
    correctOptionId: 'r1_horario',
  },
  {
    id: 'q3',
    kind: 'question',
    order: 4,
    eyebrow: 'PREGUNTA 03',
    title: 'Si pudieras resolver un problema real de Guatemala, ¿cuál elegirías?',
    options: [
      { id: 'q3_negocios', label: 'Que las tienditas y negocios del barrio vendan con sus propias apps' },
      { id: 'q3_internet', label: 'Que un pueblo entero tenga internet estable por primera vez' },
      { id: 'q3_automatizar', label: 'Que la industria guatemalteca compita con robots y automatización' },
      { id: 'q3_eficiencia', label: 'Que las empresas dejen de perder tiempo y dinero en procesos lentos' },
      { id: 'q3_dispositivos', label: 'Que Guatemala diseñe su propia tecnología (con los chips ya empezó)' },
    ],
  },
  {
    id: 'q4',
    kind: 'question',
    order: 5,
    eyebrow: 'PREGUNTA 04',
    title: 'Te toca aprender algo totalmente nuevo. ¿Cuál es tu jugada?',
    options: [
      { id: 'q4_manos', label: 'Me lanzo a probar: prefiero equivocarme rápido y aprender haciendo' },
      { id: 'q4_logica', label: 'Primero entiendo la lógica de fondo; ya con la teoría clara, avanzo' },
      { id: 'q4_panorama', label: 'Miro el panorama completo: cómo encaja cada pieza antes de empezar' },
      { id: 'q4_gente', label: 'Busco a quien ya sabe: pregunto, coordino ideas y aprendo en equipo' },
    ],
  },
  {
    id: 'r2',
    kind: 'challenge',
    order: 6,
    eyebrow: 'RETO 02',
    title: 'La tienda de doña Mary se queda sin producto justo los días que más vende. Te pide ayuda. ¿Por dónde empiezas?',
    helper: 'Aquí no hay respuesta correcta: tu elección revela cómo piensas.',
    options: [
      { id: 'r2_app', label: 'Le hago una app sencilla que le avise cuándo pedir más' },
      { id: 'r2_datos', label: 'Analizo sus ventas de los últimos meses para predecir qué se acaba' },
      { id: 'r2_sensor', label: 'Le instalo un sensor que cuente el inventario en tiempo real' },
      { id: 'r2_proceso', label: 'Rediseño cómo y cuándo les hace pedidos a sus proveedores' },
    ],
  },
  {
    id: 'q5',
    kind: 'question',
    order: 7,
    eyebrow: 'PREGUNTA 05',
    title: 'Imagínate en 6 años, en un trabajo que te encanta. ¿Dónde estás?',
    options: [
      { id: 'q5_software', label: 'En una empresa de tecnología o mi propia startup, creando software' },
      { id: 'q5_planta', label: 'En una planta o laboratorio, entre máquinas y prototipos' },
      { id: 'q5_liderando', label: 'Liderando proyectos y equipos en una gran empresa' },
      { id: 'q5_campo', label: 'En campo, diseñando y levantando redes que conectan gente' },
      { id: 'q5_produccion', label: 'Haciendo que la producción y la logística de una empresa vuelen' },
    ],
  },
  {
    id: 'q6',
    kind: 'question',
    order: 8,
    eyebrow: 'PREGUNTA 06',
    title: 'Seamos honestos: ¿cómo te llevas con la matemática?',
    helper: 'No hay respuesta mala. Esto nos ayuda a darte el mejor punto de partida.',
    options: [
      { id: 'q6_gusta', label: 'Me gusta y se me da bien' },
      { id: 'q6_defiendo', label: 'Me defiendo, aunque a veces me cuesta' },
      { id: 'q6_estresa', label: 'Me estresa, siento que no soy bueno para eso' },
      { id: 'q6_miedo', label: 'Me preocupa que sea un obstáculo para estudiar ingeniería' },
    ],
  },
];
