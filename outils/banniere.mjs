#!/usr/bin/env node
// Dessine assets/banniere.svg : ciel de nuit sur Paris, lune en croissant, tour Eiffel dorée
// et un terminal qui tape ses lignes tour à tour. Tout est calculé ici, sans service extérieur.
//   node outils/banniere.mjs
// Les animations sont en CSS : elles s'arrêtent si le visiteur demande moins de mouvement.
import { mkdirSync, writeFileSync } from 'node:fs';

const n1 = (v) => Math.round(v * 10) / 10;
const L = 1200;
const H = 360;
const LIGNES = [
  'énergie, open data et API publiques',
  'git push le vendredi ? évidemment',
];
const PAR_LIGNE = 4; // secondes d'affichage de chaque ligne du terminal
const CYCLE = PAR_LIGNE * LIGNES.length;
const FIN_FRAPPE = n1((1.68 / CYCLE) * 100); // la frappe dure 1,68 s, quel que soit le nombre de lignes
const PART = 100 / LIGNES.length; // part du cycle où chaque ligne est visible
const X_INVITE = 72;
const X_TEXTE = 100;
const Y_TERMINAL = 258;
const CHASSE = 13.2; // largeur d'un caractère à chasse fixe en 22 px
const TOUR = 1010; // axe de la tour Eiffel
const LUNE = { x: 790, y: 86, r: 34 };

// Hasard reproductible : la bannière est identique à chaque génération.
let graine = 20261203;
const hasard = () => {
  graine = (graine * 1664525 + 1013904223) % 4294967296;
  return graine / 4294967296;
};
const entre = (a, b) => a + (b - a) * hasard();
const anime = (duree, delai) => `animation-duration:${n1(duree)}s;animation-delay:${n1(delai)}s`;

// Ciel : petites étoiles qui scintillent chacune à son rythme, et quelques étincelles à quatre branches.
const etoiles = Array.from({ length: 110 }, () => {
  const r = hasard() < 0.85 ? entre(0.5, 1.2) : entre(1.3, 2);
  return `<circle cx="${n1(entre(10, L - 10))}" cy="${n1(entre(8, 250))}" r="${n1(r)}" class="scintille" style="${anime(entre(2.2, 6), -entre(0, 6))}"/>`;
}).join('');
const etincelle = ([x, y, t]) =>
  `<path d="M${x} ${y - t}Q${x} ${y} ${x + t} ${y}Q${x} ${y} ${x} ${y + t}Q${x} ${y} ${x - t} ${y}Q${x} ${y} ${x} ${y - t}Z" class="scintille" style="${anime(entre(3, 5), -entre(0, 5))}"/>`;
const etincelles = [[40, 34, 5], [668, 40, 7], [1150, 40, 6], [1160, 200, 5], [560, 232, 4]].map(etincelle).join('');

// Tour Eiffel : quatre étages, aux proportions de la vraie (premier étage à 17 %, deuxième à 35 %).
const c = TOUR;
const silhouette = [
  `M${c - 40} 360Q${c - 29} 342 ${c - 24} 324L${c - 27} 324L${c - 27} 318L${c + 27} 318L${c + 27} 324L${c + 24} 324Q${c + 29} 342 ${c + 40} 360L${c + 28} 360Q${c + 16} 338 ${c} 337Q${c - 16} 338 ${c - 28} 360Z`,
  `M${c - 21} 318Q${c - 16} 298 ${c - 13} 284L${c - 15} 284L${c - 15} 279L${c + 15} 279L${c + 15} 284L${c + 13} 284Q${c + 16} 298 ${c + 21} 318Z`,
  `M${c - 10} 279Q${c - 5} 220 ${c - 2.5} 172L${c - 3.5} 172L${c - 3.5} 167L${c + 3.5} 167L${c + 3.5} 172L${c + 2.5} 172Q${c + 5} 220 ${c + 10} 279Z`,
  `M${c - 1.3} 167L${c} 136L${c + 1.3} 167Z`,
].join('');
const demiLargeur = (y) => (y < 279 ? 2.5 + ((y - 172) / 107) * 7.5 : y < 318 ? 13 + ((y - 279) / 39) * 8 : 24 + ((y - 318) / 42) * 16);
const eclats = Array.from({ length: 22 }, () => {
  const y = entre(160, 335);
  const x = c + entre(-1, 1) * demiLargeur(y) * 0.8;
  return `<circle cx="${n1(x)}" cy="${n1(y)}" r="1.1" class="eclat" style="${anime(entre(0.9, 1.8), -entre(0, 1.8))}"/>`;
}).join('');

// Toits de Paris : immeubles aux combles mansardés, fenêtres allumées dont certaines s'éteignent.
const immeubles = [];
const fenetres = [];
for (let x = 0; x < L; ) {
  const w = Math.round(entre(26, 64));
  const presDeLaTour = Math.abs(x + w / 2 - c) < 70;
  const h = Math.round(presDeLaTour ? entre(12, 24) : x < 680 ? entre(16, 44) : entre(26, 62));
  const y = H - h;
  immeubles.push(`<rect x="${x}" y="${y}" width="${w + 1}" height="${h}"/>`);
  if (hasard() < 0.55 && !presDeLaTour) immeubles.push(`<path d="M${x + 3} ${y}L${x + 8} ${y - 7}L${x + w - 8} ${y - 7}L${x + w - 3} ${y}Z"/>`);
  if (hasard() < 0.4) immeubles.push(`<rect x="${x + Math.round(w * 0.7)}" y="${y - 12}" width="4" height="8"/>`);
  for (let fx = x + 5; fx < x + w - 6; fx += 9) {
    for (let fy = y + 6; fy < H - 6; fy += 11) {
      if (hasard() >= 0.3) continue;
      const clignote = hasard() < 0.25 ? ` class="fenetre" style="${anime(entre(6, 14), -entre(0, 14))}"` : '';
      fenetres.push(`<rect x="${fx}" y="${fy}" width="3.5" height="5"${clignote}/>`);
    }
  }
  x += w;
}

// Terminal : chaque ligne s'écrit caractère par caractère, reste affichée, puis laisse la place.
const fenetre = CYCLE / LIGNES.length;
const frappe = [];
const masques = [];
const lignes = LIGNES.map((texte, i) => {
  const n = [...texte].length;
  const d = n1(n * CHASSE);
  frappe.push(`@keyframes frappe${i}{0%{transform:translateX(-${d}px);animation-timing-function:steps(${n},end)}${FIN_FRAPPE}%{transform:translateX(0)}100%{transform:translateX(0)}}`);
  masques.push(`<mask id="m${i}"><rect x="${X_TEXTE}" y="232" width="${d + 4}" height="36" fill="#fff" style="animation:frappe${i} ${CYCLE}s infinite ${i * fenetre}s"/></mask>`);
  return `<g class="ligne" style="animation-delay:${i * fenetre}s${i ? ';opacity:0' : ''}">`
    + `<text x="${X_TEXTE}" y="${Y_TERMINAL}" class="mono" textLength="${d}" lengthAdjust="spacingAndGlyphs" mask="url(#m${i})">${texte}</text>`
    + `<rect x="${n1(X_TEXTE + d + 3)}" y="240" width="11" height="22" rx="1.5" fill="#7ee787" style="animation:frappe${i} ${CYCLE}s infinite ${i * fenetre}s,clignote 1s steps(1) infinite"/></g>`;
}).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" role="img" aria-labelledby="titre desc">
<title id="titre">Gaspard Guillot, ingénieur IT</title>
<desc id="desc">Ciel de nuit animé au-dessus des toits de Paris, lune en croissant et tour Eiffel dorée. Un terminal écrit tour à tour : ${LIGNES.join(' ; ')}.</desc>
<style>
text{font-family:'Segoe UI','Helvetica Neue',Ubuntu,Arial,sans-serif}
.mono{font:22px 'Cascadia Code','JetBrains Mono','SF Mono',Consolas,Menlo,'DejaVu Sans Mono',monospace;fill:#e2e8f0}
.scintille{fill:#fff;opacity:.8;animation:scintille 4s ease-in-out infinite}
@keyframes scintille{0%,100%{opacity:.25}50%{opacity:1}}
.eclat{fill:#fff;opacity:0;animation:eclat 1.4s ease-in-out infinite}
@keyframes eclat{0%,100%{opacity:0}50%{opacity:1}}
.fenetre{animation:fenetre 10s steps(1) infinite}
@keyframes fenetre{0%{opacity:1}55%{opacity:.12}85%{opacity:1}}
.aurore{animation:aurore 18s ease-in-out infinite alternate}
.aurore.b{animation-duration:23s}
@keyframes aurore{from{transform:translateX(-40px)}to{transform:translateX(40px)}}
.flotte{animation:flotte 8s ease-in-out infinite}
@keyframes flotte{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.filante{opacity:0;animation:filante 11s linear 3s infinite}
@keyframes filante{0%{transform:translate(0,0);opacity:0}1.5%{opacity:1}8%{transform:translate(420px,147px);opacity:0}100%{transform:translate(420px,147px);opacity:0}}
.faisceau{opacity:.35;animation:faisceau 6s ease-in-out infinite}
@keyframes faisceau{0%,100%{opacity:0}50%{opacity:1}}
.balise{animation:balise 1.6s steps(1) infinite}
@keyframes balise{0%{opacity:1}50%{opacity:.25}}
.entree{animation:entree .9s cubic-bezier(.2,.7,.2,1) backwards}
@keyframes entree{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.ligne{animation:ligne ${CYCLE}s linear infinite}
@keyframes ligne{0%{opacity:1}${n1(PART - 2.3)}%{opacity:1}${n1(PART)}%{opacity:0}100%{opacity:0}}
@keyframes clignote{0%{opacity:1}50%{opacity:0}}
${frappe.join('\n')}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
<clipPath id="cadre"><rect width="${L}" height="${H}" rx="20"/></clipPath>
<linearGradient id="ciel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#060a1f"/><stop offset=".55" stop-color="#111a45"/><stop offset="1" stop-color="#2a1352"/></linearGradient>
<linearGradient id="nom" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c4b5fd"/></linearGradient>
<linearGradient id="or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1bf"/><stop offset=".45" stop-color="#f4bd4f"/><stop offset="1" stop-color="#b7791f"/></linearGradient>
<linearGradient id="toits" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1130"/><stop offset="1" stop-color="#03050d"/></linearGradient>
<linearGradient id="queue" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="-80" y2="-28"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="faisceauG" gradientUnits="userSpaceOnUse" x1="${c}" y1="0" x2="${c - 230}" y2="0"><stop offset="0" stop-color="#fff0be" stop-opacity=".55"/><stop offset="1" stop-color="#fff0be" stop-opacity="0"/></linearGradient>
<linearGradient id="faisceauD" gradientUnits="userSpaceOnUse" x1="${c}" y1="0" x2="${c + 180}" y2="0"><stop offset="0" stop-color="#fff0be" stop-opacity=".55"/><stop offset="1" stop-color="#fff0be" stop-opacity="0"/></linearGradient>
<radialGradient id="lueur"><stop offset="0" stop-color="#fff3c4" stop-opacity=".35"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
<pattern id="treillis" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6M0 0H6" stroke="#4a2c05" stroke-width=".8" opacity=".55"/></pattern>
<filter id="flou" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="45"/></filter>
<filter id="halo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="ombre" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="8" flood-color="#7c3aed" flood-opacity=".6"/></filter>
<mask id="croissant"><circle cx="${LUNE.x}" cy="${LUNE.y}" r="${LUNE.r}" fill="#fff"/><circle cx="${LUNE.x + 15}" cy="${LUNE.y - 10}" r="${LUNE.r - 4}" fill="#000"/></mask>
${masques.join('\n')}
</defs>
<g clip-path="url(#cadre)">
<rect width="${L}" height="${H}" fill="url(#ciel)"/>
<g filter="url(#flou)"><ellipse class="aurore" cx="320" cy="30" rx="380" ry="80" fill="#7c3aed" opacity=".35"/><ellipse class="aurore b" cx="980" cy="10" rx="320" ry="70" fill="#0ea5e9" opacity=".22"/></g>
<g>${etoiles}${etincelles}</g>
<g class="filante"><g transform="translate(430 12)"><line x1="0" y1="0" x2="-80" y2="-28" stroke="url(#queue)" stroke-width="2" stroke-linecap="round"/><circle r="1.8" fill="#fff"/></g></g>
<g class="flotte"><circle cx="${LUNE.x}" cy="${LUNE.y}" r="74" fill="url(#lueur)"/><circle cx="${LUNE.x}" cy="${LUNE.y}" r="${LUNE.r}" fill="#fff3c4" mask="url(#croissant)"/></g>
<polygon points="${c},136 ${c - 230},118 ${c - 230},154" fill="url(#faisceauG)" class="faisceau"/>
<polygon points="${c},136 ${c + 180},118 ${c + 180},154" fill="url(#faisceauD)" class="faisceau" style="animation-delay:-3s"/>
<path d="${silhouette}" fill="#f5b942" opacity=".55" filter="url(#halo)"/>
<path d="${silhouette}" fill="url(#or)"/>
<path d="${silhouette}" fill="url(#treillis)"/>
<g>${eclats}</g>
<circle cx="${c}" cy="136" r="2.4" fill="#fff4c2" class="balise"/>
<g fill="url(#toits)">${immeubles.join('')}</g>
<g fill="#ffd27a" opacity=".85">${fenetres.join('')}</g>
<text x="${X_INVITE - 3}" y="158" class="entree" filter="url(#ombre)" style="animation-delay:.25s;font-size:64px;font-weight:700;fill:url(#nom)">Gaspard Guillot</text>
<text x="${X_INVITE}" y="202" class="entree" style="animation-delay:.45s;font-size:26px;font-weight:500;fill:#cbd5ff">Ingénieur IT</text>
<g class="entree" style="animation-delay:.65s"><text x="${X_INVITE}" y="${Y_TERMINAL}" class="mono" style="fill:#7ee787">❯</text>${lignes}</g>
</g>
<rect x=".5" y=".5" width="${L - 1}" height="${H - 1}" rx="20" fill="none" stroke="#fff" stroke-opacity=".08"/>
</svg>
`;

const sortie = new URL('../assets/banniere.svg', import.meta.url);
mkdirSync(new URL('.', sortie), { recursive: true });
writeFileSync(sortie, svg);
console.log(`assets/banniere.svg : ${(svg.length / 1024).toFixed(1)} Ko`);
