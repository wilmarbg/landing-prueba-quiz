#!/usr/bin/env bash
# Guardián PreToolUse: bloquea acciones peligrosas antes de que ocurran.
# Exit 2 = bloquear la herramienta y explicar a Claude por qué.

input=$(cat)

# 1. Bloquear lectura/escritura de archivos .env (secretos reales)
#    .env.example está permitido.
if echo "$input" | grep -qE '\.env(\.local|\.production|\.development)?"' \
   && ! echo "$input" | grep -q '\.env\.example'; then
  echo "BLOQUEADO: no se permite leer ni modificar archivos .env (contienen secretos). Usa .env.example para documentar variables." >&2
  exit 2
fi

# 2. Bloquear comandos destructivos en Bash
if echo "$input" | grep -qE 'rm -rf /[^a-zA-Z]|rm -rf ~|DROP (TABLE|DATABASE|SCHEMA)|TRUNCATE |git push.*--force|git reset --hard origin'; then
  echo "BLOQUEADO: comando destructivo detectado. Si es intencional, el humano debe ejecutarlo manualmente." >&2
  exit 2
fi

# 3. Bloquear instalación de dependencias no aprobadas silenciosamente
if echo "$input" | grep -qE '"command"[^"]*"[^"]*npm (install|i) ' \
   && ! echo "$input" | grep -qE 'npm (install|i)( --save-dev| -D)?( )?"?$'; then
  # Permitido, pero recordar la regla del stack
  echo "RECORDATORIO: el stack está congelado (next, react, pg, zod, tailwind). Nuevas dependencias requieren aprobación explícita del usuario en el chat." >&2
  exit 0
fi

exit 0
