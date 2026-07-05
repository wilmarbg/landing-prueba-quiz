// Recursos VERIFICADOS por humano — fuente de verdad.
// Regla: la IA jamás genera URLs ni recursos nuevos; solo puede mencionar
// por nombre los que aparecen aquí. La UI renderiza los enlaces.

export interface StudyResource {
  id: string;
  name: string;
  what: string; // qué es y para qué sirve, en lenguaje del estudiante
  url: string;
  area: 'matematica' | 'fisica' | 'computacion' | 'general';
}

// URL oficial del examen de ubicación / guías de estudio.
// TODO(HUMANO): pega aquí la URL oficial exacta que ya verificaste
// (la que le diste a Claude Code) antes de la entrega.
export const EXAM_INFO = {
  label: 'Ver guías oficiales del examen',
  url: 'https://www.galileo.edu/admisiones/examen-de-ubicacion/',
} as const;

export const STUDY_RESOURCES: StudyResource[] = [
  {
    id: 'khan',
    name: 'Khan Academy en español',
    what: 'Cursos gratis de matemática y física, con videos y ejercicios para practicar a tu ritmo.',
    url: 'https://es.khanacademy.org',
    area: 'general',
  },
  {
    id: 'julioprofe',
    name: 'julioprofe (YouTube)',
    what: 'El profe de matemática más visto de Latinoamérica: explica paso a paso, sin enredos.',
    url: 'https://www.youtube.com/@julioprofe',
    area: 'matematica',
  },
  {
    id: 'codeorg',
    name: 'Code.org',
    what: 'Para probar la programación desde cero, gratis y en español. Ideal antes de tu primer curso.',
    url: 'https://code.org/es-ES',
    area: 'computacion',
  },
];

// Nombres que el prompt de IA puede mencionar (se pasa como lista blanca).
export const ALLOWED_RESOURCE_NAMES: string[] = [
  'Khan Academy',
  'julioprofe',
  'Code.org',
  'las guías oficiales del examen de ubicación',
];
