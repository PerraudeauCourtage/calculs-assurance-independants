'use strict';
// Paramètres 2026. À revoir chaque janvier (voir « Mise à jour annuelle » dans le README).
// Chaque valeur indique sa source officielle dans le commentaire.

module.exports = {
  miseAJour: '2026-11-15',

  // Plafond annuel de la Sécurité sociale (PASS) 2026 : arrêté du 22 décembre 2025 (Légifrance).
  PASS: 48060,

  // Déduction Madelin : article 154 bis du Code général des impôts.
  madelin: {
    tauxBenefice: 0.0375, // 3,75 % du bénéfice imposable
    tauxPass: 0.07, // + 7 % du PASS
    plafondEnPass: 8, // le total est limité à 3 % de 8 PASS
    tauxPlafond: 0.03,
  },

  // Indemnités journalières d'arrêt de travail (montants bruts, en euros par jour).
  arret: {
    // Régime des indépendants (SSI) : revenu annuel moyen / 730, borné. Source : ameli.fr, 2026.
    ssi: { min: 26.33, max: 65.84, carence: 3, diviseur: 730 },
    // Micro-entrepreneurs : mêmes règles avec un plancher plus bas, et rien sous un revenu minimal.
    micro: { min: 6.27, max: 65.84, revenuMinimal: 4582.03 },
    // Professions libérales : indemnités de la Sécurité sociale du 4e au 90e jour. Source : ameli.fr, 2026.
    liberal: { min: 26.33, max: 197.51, dernierJourCpam: 90 },
    // Micro-entrepreneurs libéraux relevant de la CIPAV : mêmes IJ que les libéraux, jusqu'au 90e jour.
    microLiberalCipav: { max: 197.51 },
    // Conjoint collaborateur : indemnité forfaitaire.
    conjoint: 26.33,
    // Exploitants agricoles (MSA, Amexa, au 1er avril 2026) : 26 €/jour du 4e au 28e jour, puis 34,66 €/jour.
    agricole: { debut: 26, apres28: 34.66 },
    // Abattements forfaitaires du régime micro (revenu = chiffre d'affaires après abattement).
    abattements: { vente: 0.71, services: 0.5, liberal: 0.34, liberal_cipav: 0.34 },
    // CARMF (médecins) : IJ à partir du 91e jour, selon le revenu (bornes en euros par an).
    carmf: { revenuBas: 48060, revenuHaut: 144180, ijMin: 65.84, ijMax: 197.51 },
  },

  // Caisses de retraite et de prévoyance des professions libérales : indemnité journalière versée par la caisse
  // à partir du 91e jour (euros par jour). null = règle propre à la caisse, calculée dans le code.
  caisses: {
    cipav: { nom: 'CIPAV (architectes, ostéopathes, psychologues…)', ij: 0 },
    carmf: { nom: 'CARMF (médecins)', ij: null },
    carpimko: { nom: 'CARPIMKO (infirmiers, kinésithérapeutes, orthophonistes…)', ij: 55.44 },
    carcdsf_dent: { nom: 'CARCDSF (chirurgiens-dentistes)', ij: 113.22 },
    carcdsf_sf: { nom: 'CARCDSF (sages-femmes)', ij: 49.7 },
    cavec: { nom: 'CAVEC (experts-comptables)', ij: 130 },
    cavp: { nom: 'CAVP (pharmaciens)', ij: 0 },
    carpv: { nom: 'CARPV (vétérinaires)', ij: 0 },
    cnbf: { nom: 'CNBF (avocats)', ij: 90 },
    cprn: { nom: 'CPRN (notaires)', ij: 0 },
    cavom: { nom: 'CAVOM (huissiers, commissaires-priseurs…)', ij: 0 },
    cavamac: { nom: 'CAVAMAC (agents généraux d’assurance)', ij: 0 },
    ssi: { nom: 'Autre profession libérale (SSI)', ij: null },
  },
};
