'use strict';

module.exports = ({ strapi }) => {
  // Register global lifecycles for audit logging
  const lifecycles = require('./lifecycles');
  strapi.db.lifecycles.subscribe(lifecycles(strapi));
};
