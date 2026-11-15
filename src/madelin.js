'use strict';
const P = require('./parametres');

/**
 * Plafond annuel de déduction Madelin (prévoyance + complémentaire santé) d'un travailleur non salarié au réel.
 * 3,75 % du bénéfice imposable + 7 % du PASS, le total étant limité à 3 % de 8 PASS (art. 154 bis du CGI).
 * Le bénéfice est celui d'avant déduction de ces cotisations.
 */
function plafondMadelin(benefice) {
  const m = P.madelin;
  return Math.min(m.tauxBenefice * Math.max(0, benefice) + m.tauxPass * P.PASS, m.tauxPlafond * m.plafondEnPass * P.PASS);
}

/**
 * Simulation : cotisations déductibles et économie d'impôt sur le revenu.
 * @param {{benefice:number, cotisationsSante?:number, cotisationsPrevoyance?:number, tmi?:number}} p
 *   tmi = taux marginal d'imposition en % (0, 11, 30, 41 ou 45).
 */
function deductionMadelin(p) {
  const tmi = p.tmi === undefined ? 30 : p.tmi;
  if (![0, 11, 30, 41, 45].includes(tmi)) throw new RangeError('tmi doit valoir 0, 11, 30, 41 ou 45');
  if (!(p.benefice >= 0)) throw new RangeError('benefice doit être un nombre positif ou nul');
  const sante = Math.max(0, p.cotisationsSante || 0);
  const prevoyance = Math.max(0, p.cotisationsPrevoyance || 0);
  const actuel = sante + prevoyance;
  const plafond = plafondMadelin(p.benefice);
  const deduit = Math.min(actuel, plafond);
  return {
    plafond,
    deduit,
    economieImpot: (deduit * tmi) / 100,
    margeRestante: Math.max(0, plafond - actuel),
    depassement: Math.max(0, actuel - plafond),
  };
}

module.exports = { plafondMadelin, deductionMadelin };
