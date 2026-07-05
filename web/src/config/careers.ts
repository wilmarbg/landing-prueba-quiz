import type { Career } from '@/types/quiz';

// Las 6 ingenierías de pregrado de Universidad Galileo (FISICC + FACTI)
// verificadas en las páginas oficiales de ambas facultades.
// NOTA: info_url apunta a la facultad; si existe página específica de cada
// carrera, reemplazar el enlace antes de la entrega.

export const CAREERS: Career[] = [
  {
    code: 'sistemas',
    name: 'Ingeniería de Sistemas, Informática y Ciencias de la Computación',
    shortName: 'Ingeniería en Sistemas',
    faculty: 'FISICC',
    tagline: 'Crea la tecnología y el software que mueve al mundo',
    description:
      'Aprendes a diseñar, programar y dirigir soluciones de software. Es la carrera de quienes quieren crear apps, plataformas, videojuegos e inteligencia artificial, y liderar proyectos tecnológicos en cualquier tipo de empresa.',
    projects: [
      'Una app móvil que resuelva un problema de tu comunidad',
      'Un videojuego o una plataforma web',
      'Un modelo de inteligencia artificial que reconozca imágenes o texto',
    ],
    dayInLife:
      'Programas, resuelves retos de lógica, diseñas cómo debe funcionar un sistema y colaboras con un equipo para llevar una idea hasta que miles de personas la usan.',
    outcomes: [
      'Desarrollador de software',
      'Ingeniero de datos o de inteligencia artificial',
      'Líder de proyectos tecnológicos',
      'Fundador de una startup',
    ],
    traits: ['lógica', 'programación', 'software', 'abstracción', 'creatividad digital'],
    infoUrl: 'https://www.galileo.edu/fisicc/',
  },
  {
    code: 'electronica',
    name: 'Ingeniería en Electrónica',
    shortName: 'Ingeniería en Electrónica',
    faculty: 'FISICC',
    tagline: 'Diseña la tecnología desde el circuito hasta el chip',
    description:
      'Te enseña cómo funcionan los dispositivos por dentro: circuitos, sensores, sistemas embebidos y hasta diseño de chips. Es para quienes disfrutan entender y crear el hardware que hace posible toda la tecnología.',
    projects: [
      'Un circuito que controle las luces de tu casa desde el celular',
      'Un sensor que mida la calidad del aire',
      'El diseño de un pequeño chip (Guatemala ya forma diseñadores de chips)',
    ],
    dayInLife:
      'Diseñas y pruebas circuitos, programas microcontroladores y experimentas en el laboratorio hasta que el prototipo por fin enciende y funciona.',
    outcomes: [
      'Diseñador de hardware y chips',
      'Ingeniero de sistemas embebidos',
      'Especialista en automatización',
      'Investigador en nuevas tecnologías',
    ],
    traits: ['hardware', 'circuitos', 'física', 'experimentación', 'precisión'],
    infoUrl: 'https://www.galileo.edu/fisicc/',
  },
  {
    code: 'mecatronica',
    name: 'Ingeniería en Mecatrónica',
    shortName: 'Ingeniería en Mecatrónica',
    faculty: 'FISICC',
    tagline: 'Construye robots y máquinas inteligentes',
    description:
      'Combina mecánica, electrónica y programación para crear robots, brazos automatizados y máquinas que piensan y se mueven. Es la carrera de quienes quieren construir cosas físicas que cobran vida.',
    projects: [
      'Un brazo robótico que ordene objetos por sí solo',
      'Un dron o un vehículo autónomo',
      'Una máquina que automatice una tarea repetitiva',
    ],
    dayInLife:
      'Diseñas la parte mecánica, le agregas sensores y motores, la programas y la ves moverse por primera vez.',
    outcomes: [
      'Ingeniero de robótica',
      'Especialista en automatización industrial',
      'Diseñador de productos inteligentes',
      'Ingeniero de sistemas de alta tecnología',
    ],
    traits: ['robótica', 'mecánica', 'electrónica', 'programación', 'construir con las manos'],
    infoUrl: 'https://www.galileo.edu/fisicc/',
  },
  {
    code: 'telecomunicaciones',
    name: 'Ingeniería en Telecomunicaciones y Redes Teleinformáticas',
    shortName: 'Ingeniería en Telecomunicaciones',
    faculty: 'FISICC',
    tagline: 'Conecta al mundo: redes, internet y comunicaciones',
    description:
      'Primera en su género en la región. Aprendes cómo viaja la información: redes, internet, señales y la infraestructura que mantiene a todos conectados, con certificaciones internacionales como Cisco.',
    projects: [
      'Diseñar la red de internet de un edificio o una comunidad',
      'Configurar un sistema de comunicación inalámbrica',
      'Optimizar una red para que nunca se caiga',
    ],
    dayInLife:
      'Diseñas y configuras redes, resuelves por qué una conexión falla y trabajas para que la información llegue rápida y segura.',
    outcomes: [
      'Ingeniero de redes',
      'Especialista en ciberseguridad de redes',
      'Arquitecto de infraestructura',
      'Consultor de telecomunicaciones',
    ],
    traits: ['redes', 'conectividad', 'señales', 'infraestructura', 'comunicaciones'],
    infoUrl: 'https://www.galileo.edu/fisicc/',
  },
  {
    code: 'industrial',
    name: 'Ingeniería Industrial',
    shortName: 'Ingeniería Industrial',
    faculty: 'FACTI',
    tagline: 'Haz que todo funcione mejor, más rápido y sin desperdicio',
    description:
      'Te forma para analizar, planear y optimizar procesos: producción, logística, calidad y datos. Es para quienes disfrutan encontrar la mejor forma de hacer las cosas y liderar mejoras en cualquier empresa.',
    projects: [
      'Rediseñar el proceso de una fábrica para producir más',
      'Un sistema para reducir los tiempos de entrega',
      'Un análisis de datos que mejore la calidad de un producto',
    ],
    dayInLife:
      'Observas un proceso, mides dónde se pierde tiempo o dinero, propones una mejora con datos y la implementas junto al equipo.',
    outcomes: [
      'Ingeniero de procesos',
      'Gerente de operaciones o de calidad',
      'Analista de logística y cadena de suministro',
      'Consultor de mejora continua',
    ],
    traits: ['optimización', 'procesos', 'análisis de datos', 'logística', 'eficiencia'],
    infoUrl: 'https://www.galileo.edu/facti/',
  },
  {
    code: 'administrativa',
    name: 'Ingeniería Administrativa',
    shortName: 'Ingeniería Administrativa',
    faculty: 'FACTI',
    tagline: 'Une la tecnología con la estrategia y el liderazgo',
    description:
      'Combina la formación de ingeniería con administración: análisis, planeación, control y dirección de proyectos. Es para quienes quieren liderar equipos y decidir donde la tecnología y el negocio se encuentran.',
    projects: [
      'Un plan para digitalizar una empresa',
      'Un tablero que ayude a tomar decisiones con datos',
      'La gestión de un proyecto tecnológico de principio a fin',
    ],
    dayInLife:
      'Coordinas equipos y proyectos, analizas datos para decidir y conectas lo técnico con las metas del negocio.',
    outcomes: [
      'Gerente de proyectos',
      'Analista de negocios',
      'Líder de transformación digital',
      'Emprendedor',
    ],
    traits: ['liderazgo', 'gestión', 'estrategia', 'análisis', 'personas'],
    infoUrl: 'https://www.galileo.edu/facti/',
  },
];

export function getCareer(code: string): Career | undefined {
  return CAREERS.find((career) => career.code === code);
}
