// OFELTA — contraste WCAG 2.x (luminancia relativa). Ejecutar: node design/contrast.cjs
// Imprime la tabla que vive en DESIGN.md §3 y AUDIT.md. Si un par cambia, correr de nuevo.
const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
const lum = c => { const [r, g, b] = hex(c).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

const P = { paper: '#FFF6E3', white: '#FFFFFF', cream: '#FFEFc9'.toUpperCase(), sand: '#EAD9AE' };
const rows = [
  // Texto principal sobre claro (app bodeguero a pleno sol)
  ['ink / paper (texto principal)', '#17251D', P.paper],
  ['ink / white (tarjetas)', '#17251D', P.white],
  ['ink-soft / paper (apoyo ≥17px)', '#3D4A42', P.paper],
  ['ink-soft / white', '#3D4A42', P.white],
  ['ink / cream (fondos alternos)', '#17251D', P.cream],
  // Marca sobre claro
  ['market-dark / paper (titulares, links)', '#0B4A2F', P.paper],
  ['market / paper (texto acento)', '#146B45', P.paper],
  ['price-dark / paper (precio texto normal)', '#B33E08', P.paper],
  ['price-dark / white', '#B33E08', P.white],
  ['price / paper (SOLO monto ≥24px)', '#E4572E', P.paper],
  ['price / white (SOLO monto ≥24px)', '#E4572E', P.white],
  // Botones (texto sobre fondo de botón)
  ['white / market (botón primario)', '#FFFFFF', '#146B45'],
  ['white / market-dark (primario hover)', '#FFFFFF', '#0B4A2F'],
  ['ink / amber (botón ámbar hero)', '#17251D', '#FFC53D'],
  ['ink / amber-bright (gráfico)', '#17251D', '#F28C28'],
  // Campo verde (landing/hero)
  ['paper / field (titular hero)', '#FFF6E3', '#0A5C36'],
  ['white / field', '#FFFFFF', '#0A5C36'],
  ['amber / field (palabra acento hero)', '#FFC53D', '#0A5C36'],
  ['paper / field-deep (telón oscuro)', '#FFF6E3', '#084C2C'],
  ['price / field (PROHIBIDO en texto)', '#E4572E', '#0A5C36'],
  // Estados del pedido (familias semánticas v3)
  ['guardada: market-dark / market-tint', '#0B4A2F', '#DCE8DD'],
  ['en curso: warning-ink / warning-tint', '#7A4A00', '#FEF3C7'],
  ['juntada: paper / field', '#FFF6E3', '#0A5C36'],
  ['devuelta: price-dark / price-tint', '#B33E08', '#FFE3D3'],
  ['juntada (alternativa clara): ink / market-tint', '#17251D', '#DCE8DD'],
  // Error / aviso / foco / bordes UI
  ['error / paper', '#B42318', P.paper],
  ['error / white', '#B42318', P.white],
  ['warning-ink / warning-tint', '#7A4A00', '#FEF3C7'],
  ['focus / paper (anillo UI 3px)', '#B33E08', P.paper],
  ['ink-soft / sand (borde UI)', '#3D4A42', P.sand],
  ['market / white (borde dot "on")', '#146B45', P.white],
];

console.log('| Par | Pareja | Ratio | Nivel |');
console.log('|---|---|---|---|');
for (const [n, a, b] of rows) {
  const r = cr(a, b);
  console.log(`| ${n} | ${a} on ${b} | ${r.toFixed(2)}:1 | ${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large / UI' : 'FAIL'} |`);
}
