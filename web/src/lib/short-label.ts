// Recorta el prefijo "Ingeniería en " / "Ingeniería " del shortName para el
// título de la página y el mensaje de compartir: el shortName completo repetido
// tres veces desborda el preview de WhatsApp. Solo formatea; no inventa texto.
// Defensivo: si el nombre no empieza con el prefijo, se devuelve intacto.
const CAREER_PREFIXES = ["Ingeniería en ", "Ingeniería "];

export function shortCareerLabel(shortName: string): string {
  for (const prefix of CAREER_PREFIXES) {
    if (shortName.startsWith(prefix)) return shortName.slice(prefix.length);
  }
  return shortName;
}
