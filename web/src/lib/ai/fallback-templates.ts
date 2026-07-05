import type { ProfileInput } from "./prompts";
import type { Career } from "@/types/quiz";
import type { Profile, ProfileCareer, ProfilePrepWeek } from "@/types/profile";

// Perfil de plantilla cuando la IA falla. MISMA forma que el de la IA; el texto
// es digno y cálido: el usuario nunca debe notar que es la versión sin IA.
// Usa los datos ricos de config/careers.ts (no inventa nada nuevo). Tuteo
// SIEMPRE (nunca voseo). Los enlaces los renderiza la UI, no el texto.

// Pasa a minúscula la primera letra para incrustar una frase de config a media
// oración (los textos de config empiezan en mayúscula).
function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function buildIntro(top: Career): string {
  return `Por cómo piensas y resuelves los problemas, tu forma de encararlos encaja muy bien con ${top.shortName}. Te mueve ${top.traits[0]} y construir cosas que de verdad se usan. Aquí van tus tres ingenierías más afines y una ruta corta para llegar con confianza.`;
}

// Cada carrera usa un ángulo propio (cómo piensas / cómo resuelves / dónde
// impactas) para que las 3 tarjetas no repitan la misma fórmula.
function buildWhyYou(career: Career, index: number): string {
  if (index === 0) {
    return `${career.description} Encaja contigo porque te mueve ${career.traits[0]} y no te conformas con dejar las cosas a medias.`;
  }
  if (index === 1) {
    return `Tu manera de resolver pide retos como los de ${career.shortName}: ${lowerFirst(career.dayInLife)} ${career.description}`;
  }
  return `Aquí tu esfuerzo se nota: ${career.shortName} te abre camino hacia roles como ${lowerFirst(career.outcomes[0])} o ${lowerFirst(career.outcomes[1])}. ${career.description}`;
}

function buildCareerEntry(career: Career, index: number): ProfileCareer {
  return {
    code: career.code,
    whyYou: buildWhyYou(career, index),
    firstProject: career.projects[0] ?? career.tagline,
  };
}

// El flag gobierna la variante (anti-miedo vs. refuerzo), tal como se decidió.
function buildMathSection(mathAnxietyFlag: boolean): Profile["mathSection"] {
  if (mathAnxietyFlag) {
    return {
      title: "La matemática no te cierra la puerta",
      body: "Si sientes que la matemática se te complica, tranquilo: nadie nace sabiéndola. Es una habilidad que se entrena, como cualquier otra, y tener dudas hoy no te descalifica para ser ingeniero. La ruta de abajo arranca justo por reforzar tus bases, para que llegues al examen de ubicación con más seguridad y menos nervios.",
    };
  }
  return {
    title: "Aprovecha tu base en matemática",
    body: "Te llevas bien con la matemática, y esa es una ventaja real para ingeniería. No la dejes enfriar: la ruta de abajo te ayuda a mantener el ritmo y a repasar física y lógica para llegar al examen de ubicación afilado.",
  };
}

// Ruta estática de 4 semanas hacia el examen de ubicación. Las acciones nombran
// los recursos (Khan Academy, julioprofe, Code.org, las guías oficiales) SIN
// escribir URLs: los enlaces los renderiza la pantalla de resultados aparte.
const PREP_PLAN: ProfilePrepWeek[] = [
  {
    week: 1,
    focus: "Diagnóstico y bases",
    actions: [
      "Descarga gratis las guías oficiales del examen de ubicación (matemática, física y computación) y hojéalas para ver qué temas entran. Encuentras el enlace aquí abajo, en Recursos verificados.",
      "Crea una cuenta gratis en Khan Academy y repasa lo básico de matemática: operaciones, fracciones y ecuaciones sencillas, a tu ritmo.",
    ],
  },
  {
    week: 2,
    focus: "Matemática a fondo",
    actions: [
      "Toma los temas de matemática de la guía y estúdialos en sesiones cortas de 30-40 minutos al día; rinde más que estudiar de golpe.",
      "Cuando un tema se te atore, búscalo por su nombre en Khan Academy o en el canal de julioprofe y practica hasta resolverlo sin ver la ayuda.",
    ],
  },
  {
    week: 3,
    focus: "Física y computación",
    actions: [
      "Repasa los temas de física de la guía (movimiento, fuerzas, energía) con los videos y ejercicios de Khan Academy.",
      "Prueba la programación desde cero en Code.org, gratis y en español: te familiarizas con la lógica antes de tu primer curso.",
    ],
  },
  {
    week: 4,
    focus: "Simulacro y repaso",
    actions: [
      "Resuelve una guía oficial completa de corrido, cronometrándote como si fuera el examen real.",
      "Anota los temas donde fallaste y repasa solo esos antes del examen; no intentes repasar todo otra vez.",
    ],
  },
];

const CLOSING =
  "Ya diste el primer paso al conocerte mejor. Sigue la ruta a tu ritmo y llega al examen de ubicación sabiendo que todo esto se entrena.";

export function buildFallbackProfile(input: ProfileInput): Profile {
  const top = input.topCareers[0];
  return {
    intro: top ? buildIntro(top) : "Aquí van tus ingenierías más afines y una ruta corta para prepararte.",
    careers: input.topCareers.map(buildCareerEntry),
    mathSection: buildMathSection(input.mathAnxietyFlag),
    prepPlan: PREP_PLAN,
    closing: CLOSING,
  };
}
