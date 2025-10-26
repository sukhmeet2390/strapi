// Audit Log Controller
module.exports = {
  async find(ctx) {
    const { query } = ctx;
    const logs = await strapi.plugin('audit-log').service('audit-log').find(query);
    ctx.body = logs;
  },
};
