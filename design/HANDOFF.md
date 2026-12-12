# OFELTA — Handoff del sistema de diseño v3

Para el agente principal y para quien siga después de la pausa. Nada acá se afirma sin evidencia: lo no construido está declarado.

## (a) Hecho y verificado

- **Brand book** (`DESIGN.md`): concepto, voz/vocabulario con microcopy por estado, logos, color con familias de estado, tipografía, layout, motion, accesibilidad y sección honesta de no-construido.
- **Tokens canónicos** (`tokens.css`): 106 variables; cubre las **56/56** que `frontend/src/styles/app.css` consume hoy (verificado por script, segunda pasada) → puede reemplazar a `tokens.css`+`tokens-v2.css` importando solo este archivo antes de `app.css`, sin tocar la app.
- **Contraste ejecutable** (`contrast.cjs`): corrido con `node design/contrast.cjs` (Node v22.18.0). Resultado real: **30/31 pares AA o mejor**; único FAIL = par prohibido `price/field` (2,20:1), incluido a propósito para que nadie lo use en texto. Tabla completa en `AUDIT.md` (Apéndice).
- **Componentes** (`components.css`, 34 clases `of-*`): derivadas 1:1 de las clases reales de `app.css`; chequeo cruzado: 0 clases usadas en preview sin definir, 0 tokens usados sin definir.
- **Guía viva** (`preview.html`): autocontenida (tokens/components locales + Google Fonts), abierta y capturada en desktop (botón primario medido: 64 px exactos, Anton cargando). Para abrirla: `python -m http.server 8077 --bind 127.0.0.1` desde la raíz del workspace → `http://127.0.0.1:8077/design/preview.html` (Vite intercepta esa ruta con el SPA: hallazgo F-12 del AUDIT).
- **IA + personas** (`IA.md`, `PERSONAS.md`): mapa de 5 actos + presupuestos por pantalla; 4 personas (Miguel de simulación rol-play — no entrevista real —, Rosa, campeón, distribuidora).
- **Capturas reales** (`screenshots/`, 7 PNG): landing desktop 1440 / móvil 390, mecanismo desktop, app desktop/móvil, preview desktop ×2. Metodología en `AUDIT.md`.
- **Identidad e ilustraciones v2** (ya existentes, referenciadas): logos v2/alt/icon en `frontend/public/`, sistema de ilustraciones en `frontend/public/illustrations/` (hero, mecanismo, plata guardada, recojo — XML validado).

## (b) En curso / integración pendiente (del agente principal)

- Reemplazar los dos archivos de tokens por `design/tokens.css` (orden de imports igual: tokens → app.css). Sin cambios de valores que romper: los nombres se conservaron; solo cambian valores donde v1/v2 discrepaban (paper `#FFFBF0→#FFF6E3`, amber `#E8A317→#FFC53D`, price `#D9480F→#E4572E`, sand `#F3E9D2→#EAD9AE`) — todos ya activos hoy por orden de cascada (tokens-v2 se importa segundo).
- Renombrar clases de app a `of-*` cuando se toque cada pantalla (mapeo: `.btn-primary→.of-btn-primary`, `.card→.of-card`, `.price-hero→.of-price-hero`, `.dots/.dot.on→.of-dots/.of-dot.is-on`, `.tier-item.reached→.of-tier-item.is-reached`, `.alert-error/warn→.of-alert-*`, `.chip-ok→.of-chip-state.is-saved`, `.success-check→.of-success`, `.v2-stamp→.of-stamp`, `.v2-price-tag→.of-price-tag`). No es bloqueante: los nombres viejos siguen funcionando con los tokens nuevos.
- Fixes de auditoría F-01…F-13 (detalle y severidades en `AUDIT.md`). Prioridad: F-01/F-02/F-03 (hero legible en desktop y móvil), F-04 (overflow 402>390), F-05 (una sola escala de pedido demo).

## (c) Pendiente explícito (especificado, nada construido)

1. **Animación del sendero del hero** (dibujo progresivo + etiquetas que caen con `--motion-tag-settle`): especificada en DESIGN.md §6–§7. Hoy el SVG es estático y la animación vive solo en el widget de precio (JS 2.400 ms/bodega).
2. **Panel asociación/distribuidora (P-01…P-07):** especificado en IA.md; sin UI. El “panel técnico” actual es de desarrollador, no del panel.
3. **Flujo de recuperación de cuenta** (“perdí mi celular”): respondido en FAQ con prosa; sin pantalla. Especificación mínima en IA.md §4.
4. **Cola offline real:** el microcopy “queda guardado en tu teléfono” está especificado; hoy un fallo de red es alerta + reintento manual.
5. **Logo monocromo y variante favicon simplificada** (<32 px): especificados en DESIGN.md §2, sin archivo.
6. **Wordmark a paths** para impresión: pendiente de conversión (hoy `<text>` con fallback de fuentes).
7. **Capturas faltantes:** mecanismo en móvil (F-03), estados confirmar/listo/error de la app en vivo, panel (no existe), reduced-motion en preview.
8. **Pasada con lector de pantalla y zoom 200 %:** declarada, no ejecutada.

## (d) Cómo retomar

1. Servir la guía: `python -m http.server 8077 --bind 127.0.0.1` → `http://127.0.0.1:8077/design/preview.html`.
2. Revalidar contraste tras cualquier cambio de color: `node design/contrast.cjs` y comparar contra la tabla del Apéndice en AUDIT.md.
3. Revalidar tokens tras cualquier rename: las 56 variables de `app.css` deben seguir existiendo en `design/tokens.css`.
4. Levantar la app: servidor Vite en `http://127.0.0.1:5173` (ya configurado por el agente principal); capturar a 1440×900 y 390×844 antes de afirmar cualquier mejora visual.
5. Leer en orden: `DESIGN.md` → `AUDIT.md` (hallazgos abiertos) → este handoff.

## (e) No verificado

- Que el flujo de passkey en PC/móvil funcione de punta a punta con el login cruzado por QR (pendiente del spike de demo ya anotado en la conversación; esta auditoría no lo ejecutó).
- Que Reflector responda en testnet de forma sostenida: en la captura de auditoría la fuente de precio cayó a demo (3,780) — comportamiento correcto y etiquetado en dev-panel, pero la inestabilidad del feed no está caracterizada.
- Comprensión real por bodegueros: Miguel es simulación rol-play. La validación con ≥5 bodegueros reales (familia del fundador como primer acceso) sigue pendiente y es el ítem de mayor valor antes del freeze visual.
