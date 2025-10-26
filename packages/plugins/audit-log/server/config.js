'use strict';

module.exports = {
  default: {
    enabled: true,
    excludeContentTypes: [],
  },
  validator(config) {
    if (typeof config.enabled !== 'boolean') {
      throw new Error('auditLog.enabled must be a boolean');
    }
    if (!Array.isArray(config.excludeContentTypes)) {
      throw new Error('auditLog.excludeContentTypes must be an array');
    }
  },
};
