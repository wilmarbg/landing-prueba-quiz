// Verificación manual del motor de scoring (NO es un test framework).
// Correr desde web/ con:  npx tsx src/lib/scoring/engine.check.ts
// Confirma a ojo que perfiles claros caen en la carrera esperada.

import { calculateResult, THEORETICAL_MAX } from './engine';
import type { QuizAnswers } from './types';

type Profile = { name: string; expected: string; answers: QuizAnswers };

const profiles: Profile[] = [
  {
    name: 'Perfil claramente de SOFTWARE',
    expected: 'sistemas',
    answers: {
      q1: 'q1_app',
      q2: 'q2_programar',
      r1: 'r1_horario',
      q3: 'q3_negocios',
      q4: 'q4_logica',
      r2: 'r2_app',
      q5: 'q5_software',
      q6: 'q6_gusta',
    },
  },
  {
    name: 'Perfil claramente de REDES',
    expected: 'telecomunicaciones',
    answers: {
      q1: 'q1_red',
      q2: 'q2_conectar',
      r1: 'r1_horario',
      q3: 'q3_internet',
      q4: 'q4_logica',
      r2: 'r2_datos',
      q5: 'q5_campo',
      q6: 'q6_defiendo',
    },
  },
  {
    name: 'Perfil claramente INDUSTRIAL',
    expected: 'industrial',
    answers: {
      q1: 'q1_fabrica',
      q2: 'q2_optimizar',
      r1: 'r1_horario',
      q3: 'q3_eficiencia',
      q4: 'q4_panorama',
      r2: 'r2_proceso',
      q5: 'q5_produccion',
      q6: 'q6_defiendo',
    },
  },
];

function printTheoreticalMax(): void {
  console.log('== Máximo teórico por carrera (constante derivada de la matriz) ==');
  for (const [code, max] of Object.entries(THEORETICAL_MAX)) {
    console.log(`  ${code.padEnd(20)} ${max}`);
  }
  console.log('');
}

function printProfile(profile: Profile): void {
  const result = calculateResult(profile.answers);
  console.log(`== ${profile.name} (esperado: ${profile.expected}) ==`);
  console.log(`  math_anxiety_flag: ${result.mathAnxietyFlag}`);
  console.log('  top-3:');
  result.topCareers.forEach((code, index) => {
    console.log(`    ${index + 1}. ${code.padEnd(20)} ${result.scores[code]}%`);
  });
  const ok = result.topCareers[0] === profile.expected;
  console.log(`  -> #1 == esperado: ${ok ? 'OK' : 'REVISAR'}`);
  console.log('');
}

printTheoreticalMax();
for (const profile of profiles) {
  printProfile(profile);
}
