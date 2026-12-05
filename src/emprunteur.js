'use strict';
// Formules de base d'un prêt amortissable et de son assurance. Calcul pur, aucun tarif d'assureur.

/** Mensualité hors assurance d'un prêt à taux fixe (capital en €, taux annuel en %, durée en mois). */
function mensualite(capital, tauxAnnuel, mois) {
  const t = tauxAnnuel / 100 / 12;
  if (t === 0) return capital / mois;
  return (capital * t) / (1 - Math.pow(1 + t, -mois));
}

/** Capital restant dû après `k` mensualités payées (0 ≤ k ≤ mois). */
function capitalRestantDu(capital, tauxAnnuel, mois, k) {
  const t = tauxAnnuel / 100 / 12;
  if (t === 0) return capital * (1 - k / mois);
  const m = mensualite(capital, tauxAnnuel, mois);
  return Math.max(0, capital * Math.pow(1 + t, k) - m * ((Math.pow(1 + t, k) - 1) / t));
}

/**
 * Coût total de l'assurance sur toute la durée.
 * base 'initial' : taux annuel (%) appliqué au capital emprunté, donc cotisation constante.
 * base 'crd'     : taux annuel (%) appliqué au capital restant dû en début de mois, donc cotisation dégressive.
 */
function coutAssurance({ capital, tauxPret, mois, tauxAssurance, base = 'initial' }) {
  let total = 0;
  for (let k = 0; k < mois; k++) {
    const assiette = base === 'crd' ? capitalRestantDu(capital, tauxPret, mois, k) : capital;
    total += (assiette * tauxAssurance) / 100 / 12;
  }
  return total;
}

/** Économie (positive) en passant d'une assurance A à une assurance B sur la durée restante à partir du mois `depuis`. */
function economieChangement({ capital, tauxPret, mois, depuis = 0, a, b }) {
  const reste = (x) => {
    let total = 0;
    for (let k = depuis; k < mois; k++) {
      const assiette = x.base === 'crd' ? capitalRestantDu(capital, tauxPret, mois, k) : capital;
      total += (assiette * x.tauxAssurance) / 100 / 12;
    }
    return total;
  };
  return reste(a) - reste(b);
}

module.exports = { mensualite, capitalRestantDu, coutAssurance, economieChangement };
