'use strict';
const P = require('./parametres');

const STATUTS = ['tns', 'micro', 'liberal', 'conjoint', 'agricole'];
const borne = (x, min, max) => Math.max(min, Math.min(max, x));
// Arrondi « demi vers le haut » (valeurs positives) ; 15 chiffres significatifs d'abord, pour qu'une valeur comme
// 247,49999999999991 (erreur de virgule flottante) donne 248 comme sur le site.
const arrondiEntier = (x) => Math.round(Number(x.toPrecision(15)));
const arrondi = (x, d = 0) => arrondiEntier(x / 10 ** -d) * 10 ** -d;

/**
 * Indemnité journalière brute du jour j (1 = premier jour d'arrêt).
 * @param {number} j
 * @param {{statut:string, revenu:number, caisse?:string, activite?:string, age?:number}} x
 *   revenu = revenu annuel moyen (bénéfice) ; pour un micro-entrepreneur, revenu après abattement.
 */
function indemniteJour(j, x) {
  const a = P.arret;
  const r = x.revenu;
  switch (x.statut) {
    case 'conjoint':
      return j >= 4 ? a.conjoint : 0;
    case 'tns':
      return j >= 4 ? borne(r / a.ssi.diviseur, a.ssi.min, a.ssi.max) : 0;
    case 'micro':
      if (j < 4 || r < a.micro.revenuMinimal) return 0;
      if (x.activite === 'liberal_cipav') return j <= 90 ? borne(r / 730, a.micro.min, a.microLiberalCipav.max) : 0;
      return borne(r / 730, a.micro.min, a.micro.max);
    case 'agricole':
      return j < 4 ? 0 : j <= 28 ? a.agricole.debut : a.agricole.apres28;
    case 'liberal': {
      if (x.caisse === 'ssi') return j >= 4 ? borne(r / 730, a.ssi.min, a.ssi.max) : 0;
      if (j <= a.liberal.dernierJourCpam) {
        // Avocats : pas d'indemnité de la Sécurité sociale ; les 90 premiers jours dépendent du barreau.
        return x.caisse === 'cnbf' || j < 4 ? 0 : borne(r / 730, a.liberal.min, a.liberal.max);
      }
      if (x.caisse === 'carmf') {
        const c = a.carmf;
        const ij = r < c.revenuBas ? c.ijMin : r > c.revenuHaut ? c.ijMax : r / 730;
        return (x.age || 0) >= 70 ? ij / 2 : ij;
      }
      const caisse = P.caisses[x.caisse];
      if (!caisse) throw new RangeError('caisse inconnue : ' + x.caisse);
      return caisse.ij;
    }
    default:
      throw new RangeError('statut non géré : ' + x.statut + ' (attendu : ' + STATUTS.join(', ') + ')');
  }
}

/**
 * Revenu perçu sur un an d'arrêt, par période, comparé au revenu habituel.
 * @param {{statut:string, revenu:number, caisse?:string, activite?:string, age?:number}} p
 *   Pour un micro-entrepreneur, revenu = chiffre d'affaires annuel et activite = vente | services | liberal | liberal_cipav.
 */
function indemnitesArret(p) {
  const x = Object.assign({ caisse: '', activite: '', age: 40 }, p);
  if (!STATUTS.includes(x.statut)) throw new RangeError('statut non géré : ' + x.statut);
  if (!(x.revenu > 0)) throw new RangeError('revenu doit être un nombre positif');
  if (x.statut === 'micro') {
    x.activite = P.arret.abattements[x.activite] === undefined ? 'services' : x.activite;
    x.revenu *= 1 - P.arret.abattements[x.activite];
  }
  const mensuel = x.revenu / 12;
  const periodes = [['1er mois', 1, 30], ['2e et 3e mois', 31, 90], ['Du 4e au 12e mois', 91, 365]];
  let total = 0;
  const res = periodes.map(([libelle, debut, fin]) => {
    let somme = 0;
    for (let j = debut; j <= fin; j++) somme += indemniteJour(j, x);
    total += somme;
    return { libelle, percuParMois: arrondiEntier(((somme / (fin - debut + 1)) * 365) / 12) };
  });
  return {
    revenuHabituelParMois: arrondiEntier(mensuel),
    periodes: res,
    percuSurUnAn: arrondi(total, -1),
    perteSurUnAn: Math.max(0, arrondi(mensuel * 12 - total, -1)),
  };
}

module.exports = { indemniteJour, indemnitesArret, STATUTS };
