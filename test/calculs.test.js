'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { deductionMadelin, plafondMadelin, indemnitesArret } = require('..');
const cas = require('./fixtures.json');

// fixtures.json : résultats du calcul PHP du simulateur du site (données fictives).
test('Madelin : mêmes résultats que le simulateur du site', () => {
  for (const { entree, attendu } of cas.madelin) {
    const r = deductionMadelin(entree);
    for (const k of Object.keys(attendu)) {
      assert.ok(Math.abs(Math.round(r[k]) - attendu[k]) <= 0, `${JSON.stringify(entree)} : ${k} ${Math.round(r[k])} ≠ ${attendu[k]}`);
    }
  }
});

test('Madelin : valeurs de référence 2026', () => {
  assert.strictEqual(Math.round(plafondMadelin(0)), 3364); // 7 % du PASS
  assert.strictEqual(Math.round(plafondMadelin(80000)), 6364);
  assert.strictEqual(Math.round(plafondMadelin(1e6)), 11534); // 3 % de 8 PASS
});

test('Arrêt de travail : mêmes résultats que le simulateur du site', () => {
  for (const { entree, attendu } of cas.arret) {
    const r = indemnitesArret(entree);
    assert.deepStrictEqual(
      { revenuHabituelParMois: r.revenuHabituelParMois, periodes: r.periodes.map((p) => p.percuParMois), percuSurUnAn: r.percuSurUnAn, perteSurUnAn: r.perteSurUnAn },
      attendu,
      JSON.stringify(entree)
    );
  }
});

test('Entrées invalides refusées', () => {
  assert.throws(() => deductionMadelin({ benefice: -1 }), RangeError);
  assert.throws(() => deductionMadelin({ benefice: 1, tmi: 12 }), RangeError);
  assert.throws(() => indemnitesArret({ statut: 'salarie', revenu: 1 }), RangeError);
});
