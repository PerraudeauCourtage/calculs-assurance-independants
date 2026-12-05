'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { mensualite, capitalRestantDu, coutAssurance, economieChangement } = require('..');

test('Mensualité : 200 000 € à 3,5 % sur 20 ans', () => {
  assert.strictEqual(Math.round(mensualite(200000, 3.5, 240) * 100) / 100, 1159.92);
});

test('Mensualité : prêt à taux zéro', () => {
  assert.strictEqual(mensualite(120000, 0, 120), 1000);
});

test('Capital restant dû : égal au capital à 0, nul à la fin', () => {
  assert.strictEqual(Math.round(capitalRestantDu(200000, 3.5, 240, 0)), 200000);
  assert.ok(capitalRestantDu(200000, 3.5, 240, 240) < 0.01);
});

test('Le tableau d\'amortissement se referme : somme des principaux = capital', () => {
  const m = mensualite(150000, 2.9, 180);
  const t = 2.9 / 100 / 12;
  let reste = 150000;
  for (let k = 0; k < 180; k++) reste -= m - reste * t;
  assert.ok(Math.abs(reste) < 0.01);
});

test('Assurance sur capital initial : 0,30 % × 200 000 € × 20 ans = 12 000 €', () => {
  assert.strictEqual(Math.round(coutAssurance({ capital: 200000, tauxPret: 3.5, mois: 240, tauxAssurance: 0.3 })), 12000);
});

test('Assurance sur capital restant dû : moins chère que sur capital initial au même taux', () => {
  const p = { capital: 200000, tauxPret: 3.5, mois: 240, tauxAssurance: 0.3 };
  assert.ok(coutAssurance({ ...p, base: 'crd' }) < coutAssurance(p));
});

test('Économie en changeant d\'assurance : A 0,36 % → B 0,10 %, capital initial, dès le mois 0', () => {
  const e = economieChangement({ capital: 200000, tauxPret: 3.5, mois: 240, a: { tauxAssurance: 0.36 }, b: { tauxAssurance: 0.1 } });
  assert.strictEqual(Math.round(e), 10400);
});
