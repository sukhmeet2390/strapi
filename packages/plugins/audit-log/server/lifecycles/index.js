// Audit Log Lifecycle Hooks
// Hooks into all content types to log create, update, and delete actions

const getConfig = (strapi) => {
  const pluginConfig = strapi.config.get('plugin.audit-log', {});
  return {
    enabled: pluginConfig.enabled !== false,
    excludeContentTypes: pluginConfig.excludeContentTypes || [],
  };
};

const shouldLog = (model, config) => {
  const modelName = model.modelName || model.uid || model.collectionName;
  return config.enabled && !config.excludeContentTypes.includes(modelName);
};

const getUser = (ctx) => {
  // Extract user from context
  return ctx?.state?.user?.id || ctx?.state?.user?._id || null;
};

const { getDiff, createAuditLog } = require('./utils');

module.exports = (strapi) => {
  const config = getConfig(strapi);

  return {
    async afterCreate(event) {
      const { model, params, result, context } = event;
      if (!shouldLog(model, config)) return;
      // Bulk create support: result can be an array
      if (Array.isArray(result)) {
        const entries = result.map((item, idx) => ({
          contentType: model.modelName || model.uid,
          recordId: item.id?.toString() || item._id?.toString(),
          action: 'create',
          user: getUser(context),
          diff: getDiff('create', Array.isArray(params.data) ? { ...params, data: params.data[idx] } : params, item),
          timestamp: new Date().toISOString(),
        }));
        await createAuditLog(strapi, entries);
      } else {
        await createAuditLog(strapi, {
          contentType: model.modelName || model.uid,
          recordId: result.id?.toString() || result._id?.toString(),
          action: 'create',
          user: getUser(context),
          diff: getDiff('create', params, result),
          timestamp: new Date().toISOString(),
        });
      }
    },
    async afterUpdate(event) {
      const { model, params, result, context } = event;
      if (!shouldLog(model, config)) return;
      // Bulk update support: result can be an array
      if (Array.isArray(result)) {
        const entries = result.map((item, idx) => ({
          contentType: model.modelName || model.uid,
          recordId: item.id?.toString() || item._id?.toString(),
          action: 'update',
          user: getUser(context),
          diff: getDiff('update', Array.isArray(params.data) ? { ...params, data: params.data[idx] } : params, item),
          timestamp: new Date().toISOString(),
        }));
        await createAuditLog(strapi, entries);
      } else {
        await createAuditLog(strapi, {
          contentType: model.modelName || model.uid,
          recordId: result.id?.toString() || result._id?.toString(),
          action: 'update',
          user: getUser(context),
          diff: getDiff('update', params, result),
          timestamp: new Date().toISOString(),
        });
      }
    },
    async afterDelete(event) {
      const { model, params, result, context } = event;
      if (!shouldLog(model, config)) return;
      // Bulk delete support: params.where or result can be an array
      if (Array.isArray(result)) {
        const entries = result.map((item, idx) => ({
          contentType: model.modelName || model.uid,
          recordId: item.id?.toString() || item._id?.toString(),
          action: 'delete',
          user: getUser(context),
          diff: getDiff('delete', Array.isArray(params.where) ? { ...params, where: params.where[idx] } : params, item),
          timestamp: new Date().toISOString(),
        }));
        await createAuditLog(strapi, entries);
      } else {
        await createAuditLog(strapi, {
          contentType: model.modelName || model.uid,
          recordId: params.where?.id?.toString() || params.where?._id?.toString(),
          action: 'delete',
          user: getUser(context),
          diff: getDiff('delete', params, result),
          timestamp: new Date().toISOString(),
        });
      }
    },
  };
};
