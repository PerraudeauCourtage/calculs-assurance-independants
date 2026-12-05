# Calculs d'assurance pour indépendants

Les formules de simulateurs de [Perraudeau Courtage](https://perraudeau-courtage.fr/), publiées en clair pour que chacun puisse les vérifier : la **déduction Madelin 2026** et les **indemnités d'arrêt de travail des indépendants, par caisse**.

Mis à jour le 5 décembre 2026 · paramètres 2026 · JavaScript sans dépendance · licence MIT.

- Simulateur Madelin : <https://perraudeau-courtage.fr/simulateur-deduction-madelin/>
- Simulateur d'arrêt de travail : <https://perraudeau-courtage.fr/simulateur-arret-de-travail/>
- Version lisible en ligne : <https://perraudeaucourtage.github.io/calculs-assurance-independants/>

Les fonctions donnent les mêmes résultats que les simulateurs du site : les tests comparent plus de 250 cas fictifs avec le calcul du site.

## Installation

```js
const { deductionMadelin, indemnitesArret } = require('./index.js'); // Node 18 ou plus
```

Test : `npm test`.

## 1. Déduction Madelin

**Règle** (article 154 bis du Code général des impôts). Un travailleur non salarié imposé au réel déduit de son bénéfice ses cotisations de prévoyance et de complémentaire santé, dans cette limite :

```
plafond = 3,75 % × bénéfice imposable + 7 % × PASS
plafond ≤ 3 % × 8 × PASS
```

Le bénéfice est celui d'avant déduction de ces cotisations. Le PASS (plafond annuel de la Sécurité sociale) vaut **48 060 € en 2026** ([arrêté du 22 décembre 2025](https://www.legifrance.gouv.fr/)). Le plafond maximal est donc 3 % × 8 × 48 060 = **11 534 €**, atteint à partir d'environ 217 000 € de bénéfice.

**L'économie d'impôt** affichée est le montant déduit multiplié par la tranche marginale d'imposition (0, 11, 30, 41 ou 45 %). Elle ne compte que l'impôt sur le revenu, pas les prélèvements sociaux.

```js
deductionMadelin({ benefice: 60000, cotisationsSante: 1500, cotisationsPrevoyance: 1200, tmi: 30 });
// { plafond: 5614.2, deduit: 2700, economieImpot: 810, margeRestante: 2914.2, depassement: 0 }
```

**Limites.** Ne concerne ni les micro-entrepreneurs (abattement forfaitaire) ni les présidents de SAS (assimilés salariés). La retraite (PER) et la perte d'emploi ont des plafonds distincts. Le contrat doit être responsable, à jour des cotisations sociales, et respecter les conditions de garanties du texte.

## 2. Indemnités d'arrêt de travail des indépendants

Calcule ce que verse le régime obligatoire pendant **un an d'arrêt maladie**, mois par mois, et l'écart avec le revenu habituel. Montants **bruts**, par jour d'arrêt (jour 1 = premier jour).

| Statut | Indemnité |
|---|---|
| Artisan, commerçant, gérant majoritaire (`tns`) | Du 4e jour : revenu annuel moyen ÷ 730, entre 26,33 et 65,84 €/jour |
| Micro-entrepreneur (`micro`) | Du 4e jour : revenu ÷ 730, entre 6,27 et 65,84 €/jour ; rien sous 4 582,03 € de revenu. Revenu = chiffre d'affaires après abattement (71 % vente, 50 % services, 34 % libéral). Micro libéral relevant de la CIPAV : barème des libéraux, 90 jours |
| Profession libérale (`liberal`) | Du 4e au 90e jour : revenu ÷ 730, entre 26,33 et 197,51 €/jour (Sécurité sociale) ; à partir du 91e jour : forfait de la caisse (tableau ci-dessous) |
| Conjoint collaborateur (`conjoint`) | 26,33 €/jour dès le 4e jour |
| Exploitant agricole (`agricole`) | 26 €/jour du 4e au 28e jour, puis 34,66 € (Amexa, 1er avril 2026) |

**Indemnité journalière de la caisse à partir du 91e jour** (professions libérales) :

| Caisse (`caisse`) | €/jour |
|---|---|
| `carpimko` infirmiers, kinésithérapeutes, orthophonistes… | 55,44 |
| `carcdsf_dent` chirurgiens-dentistes | 113,22 |
| `carcdsf_sf` sages-femmes | 49,70 |
| `cavec` experts-comptables | 130 |
| `cnbf` avocats | 90 |
| `carmf` médecins | 65,84 si revenu < 48 060 € ; 197,51 si > 144 180 € ; sinon revenu ÷ 730 ; moitié après 70 ans |
| `cipav`, `cavp`, `carpv`, `cprn`, `cavom`, `cavamac` | 0 : aucune indemnité de la caisse après 90 jours |
| `ssi` autre profession libérale | barème SSI (26,33 à 65,84 €/jour) |

Pour les avocats, les 90 premiers jours relèvent du contrat collectif du barreau, variable : ils ne sont pas comptés.

```js
indemnitesArret({ statut: 'tns', revenu: 36000 });
// revenu habituel 3 000 €/mois ; versé : 1 350 € le 1er mois, 1 500 € ensuite ; perte sur un an : 18 150 €

indemnitesArret({ statut: 'liberal', caisse: 'carpimko', revenu: 45000 });
// 1 688 € le 1er mois, 1 875 € les mois 2 et 3, 1 686 € du 4e au 12e mois ; perte sur un an : 24 390 €

indemnitesArret({ statut: 'micro', revenu: 30000, activite: 'services' }); // revenu = chiffre d'affaires
```

**Limites.** Indemnités versées après 12 mois d'affiliation, calculées sur la moyenne des revenus des trois dernières années (ce code prend le revenu moyen en entrée). Une prévoyance individuelle ou le contrat d'un barreau peut compléter. Les salariés et fonctionnaires ne sont pas traités ici. Calcul indicatif, qui ne remplace pas le calcul de l'organisme.

## Sources des paramètres

- PASS 2026 : arrêté du 22 décembre 2025 (Légifrance).
- Indemnités journalières des indépendants, plafonds 2026 (26,33 / 65,84 / 197,51 €) : [ameli.fr](https://www.ameli.fr/).
- Caisses : sites de la [CARMF](https://www.carmf.fr/), [CARPIMKO](https://www.carpimko.com/), [CARCDSF](https://www.carcdsf.fr/), [CAVEC](https://www.cavec.fr/), [CNBF](https://www.cnbf.fr/) (barème 2026) ; pour la CIPAV, la CAVP, la CARPV, la CPRN, la CAVOM et la CAVAMAC, aucune indemnité de la caisse après 90 jours d'après les sources disponibles.
- Agricoles : MSA (Amexa), au 1er avril 2026.
- Fiches des régimes obligatoires des travailleurs non salariés 2026, vérifiées en octobre 2026.

Tous les paramètres sont dans [`src/parametres.js`](src/parametres.js), avec leur source.

## 3. Prêt et assurance emprunteur

Formules de base, sans aucun tarif d'assureur : mensualité, capital restant dû, coût de l'assurance et économie d'un changement de contrat (loi Lemoine, résiliation à tout moment).

```
mensualité = C × t / (1 − (1 + t)^−n)        t = taux annuel / 12, n = nombre de mois
assurance sur capital initial : cotisation mensuelle = C × taux d'assurance / 12 (constante)
assurance sur capital restant dû : cotisation du mois k = CRD(k) × taux d'assurance / 12 (dégressive)
```

```js
const { mensualite, coutAssurance, economieChangement } = require('./index.js');
mensualite(200000, 3.5, 240); // 1159.92
coutAssurance({ capital: 200000, tauxPret: 3.5, mois: 240, tauxAssurance: 0.3 }); // 12000
economieChangement({ capital: 200000, tauxPret: 3.5, mois: 240, a: { tauxAssurance: 0.36 }, b: { tauxAssurance: 0.1 } }); // ≈ 10400
```

Les taux d'assurance de l'exemple sont fictifs. Le calcul ignore la franchise, la quotité par assuré et les frais de dossier ; la cotisation réelle dépend du profil (âge, santé, profession) et du contrat.

## Mise à jour annuelle

Chaque janvier : nouveau PASS (`PASS`), nouveaux planchers et plafonds d'indemnités (`arret`), forfaits des caisses (`caisses`) et date `miseAJour`. Puis relancer les tests : ils comparent avec les simulateurs du site, qui doivent être mis à jour en même temps.

## Contact

[Perraudeau Courtage](https://perraudeau-courtage.fr/), courtage en assurance. Une erreur ou une caisse manquante : ouvrez une *issue* sur ce dépôt.
