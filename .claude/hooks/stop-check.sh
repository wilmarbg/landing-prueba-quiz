#!/usr/bin/env bash
# Stop hook: antes de que Claude Code dé por terminada su respuesta,
# verifica que el proyecto compila. Si falla, Claude recibe el error
# y debe corregirlo antes de terminar (evita entregar código roto).
#
# La app Next.js vive en web/ (ahí está package.json). El hook corre desde la
# raíz del repo, así que entramos a web/ antes de verificar.
cd "$CLAUDE_PROJECT_DIR/web" 2>/dev/null || exit 0

if [ -f "web/package.json" ]; then
  cd web || exit 0
elif [ ! -f "package.json" ]; then
  exit 0
fi

if ! grep -q '"typecheck"' package.json; then
  exit 0
fi

output=$(npm run typecheck --silent 2>&1)
if [ $? -ne 0 ]; then
  echo "TYPECHECK FALLÓ — corregir antes de terminar:" >&2
  echo "$output" | tail -30 >&2
  exit 2
fi

exit 0
