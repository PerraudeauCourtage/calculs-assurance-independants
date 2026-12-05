'use strict';
module.exports = Object.assign(
  { parametres: require('./src/parametres') },
  require('./src/madelin'),
  require('./src/arret'),
  require('./src/emprunteur')
);
