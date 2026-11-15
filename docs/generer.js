'use strict';
// Génère docs/index.html (GitHub Pages) à partir du README. Usage : node docs/generer.js (nécessite le paquet « marked »).
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const md = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
const corps = marked.parse(md);
const page = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Calculs d'assurance pour indépendants : déduction Madelin 2026 et arrêt de travail | Perraudeau Courtage</title>
<meta name="description" content="Formules ouvertes de la déduction Madelin 2026 et des indemnités d'arrêt de travail des indépendants par caisse, avec sources officielles et tests.">
<link rel="canonical" href="https://perraudeau-courtage.github.io/calculs-assurance-independants/">
<style>body{font:17px/1.6 system-ui,sans-serif;max-width:46rem;margin:0 auto;padding:1.5rem;color:#1b1f24}
table{border-collapse:collapse;width:100%;font-size:.95rem}td,th{border:1px solid #d0d7de;padding:.4rem .6rem;text-align:left;vertical-align:top}
pre,code{background:#f3f4f6;border-radius:4px}pre{padding:.8rem;overflow:auto}code{padding:.1rem .3rem}a{color:#0b5cad}
header{border-bottom:1px solid #d0d7de;margin-bottom:1rem;padding-bottom:.5rem}</style></head>
<body><header><a href="https://perraudeau-courtage.fr/">Perraudeau Courtage</a> · <a href="https://github.com/perraudeau-courtage/calculs-assurance-independants">code source</a></header>
<main>${corps}</main>
<footer><p><a href="https://perraudeau-courtage.fr/">perraudeau-courtage.fr</a> · licence MIT</p></footer></body></html>
`;
fs.writeFileSync(path.join(__dirname, 'index.html'), page);
