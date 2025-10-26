'use strict';

const getDiff = (action, params, result) => {
  if (action === 'create') {
    return { new: result };
  }
  if (action === 'delete') {
    return { old: params.where };
  }
  if (action === 'update') {
    return { before: params.data, after: result };
  }
  return null;
};

const createAuditLog = async (strapi, entryOrEntries) => {
  if (Array.isArray(entryOrEntries)) {
    await strapi.db.query('plugin::audit-log.audit-log').createMany({ data: entryOrEntries });
  } else {
    await strapi.db.query('plugin::audit-log.audit-log').create({ data: entryOrEntries });
  }
};

module.exports = {
  getDiff,
  createAuditLog,
};
