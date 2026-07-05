#!/usr/bin/env bash
# PostToolUse: tras editar un archivo .ts/.tsx/.css/.json, lo formatea con
# Prettier. Falla en silencio si Prettier aún no está instalado.
#
# El proyecto y sus node_modules viven en web/, así que Prettier se invoca
# desde ahí. El file_path que emite la herramienta es absoluto, por lo que
# funciona aunque cambiemos de directorio.
cd "$CLAUDE_PROJECT_DIR/web" 2>/dev/null || exit 0

input=$(cat)

file=$(echo "$input" | grep -oE '"file_path"[[:space:]]*:[[:space:]]*"[^"]+"' \
  | head -1 | sed 's/.*: *"//; s/"$//')

case "$file" in
  *.ts|*.tsx|*.css|*.json)
    if [ -f "$file" ] && [ -f "web/node_modules/.bin/prettier" ]; then
      (cd web && npx prettier --write "$file" >/dev/null 2>&1) || true
    fi
    ;;
esac

exit 0
