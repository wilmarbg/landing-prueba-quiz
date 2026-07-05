---
name: ui-design
description: Usar SIEMPRE antes de crear o modificar cualquier componente visual, página, estilo o texto visible al usuario. Aplica el sistema de diseño "Plano de ingeniero" del proyecto y evita el aspecto de página generada por IA.
---

# Revisión de diseño UI

Antes de escribir cualquier componente visual:

1. Leer `docs/design.md` completo (tokens, firma, prohibiciones, voz).
2. Usar ÚNICAMENTE los tokens definidos en `tailwind.config` (papel, tinta,
   plano, retícula, casco). Si un color no existe como token, no se usa.
3. Verificar que el componente incorpora el concepto "plano de ingeniero"
   donde tenga sentido (retícula, etiquetas mono, línea de trazo) sin
   sobrecargarlo: la base es sobria, la firma es UNA.

Al terminar el componente, pasar este checklist y corregir antes de avanzar:

- [ ] ¿Podría esta pantalla pertenecer a cualquier SaaS genérico? (si sí, revisar)
- [ ] ¿Usa algún "tell" prohibido? (gradiente morado, glassmorphism, emojis
      como íconos, 3 columnas de features, copy de relleno)
- [ ] ¿El texto está en español cercano, con verbos específicos en botones?
- [ ] ¿Funciona a 390px de ancho con touch targets ≥ 44px?
- [ ] ¿Tiene focus visible y respeta prefers-reduced-motion?
- [ ] ¿Los números/etiquetas usan IBM Plex Mono y los titulares Archivo?
