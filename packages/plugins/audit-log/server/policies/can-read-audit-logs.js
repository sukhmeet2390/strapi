// Policy: Only allow users with 'read_audit_logs' permission
module.exports = async (ctx, next) => {
  const user = ctx.state.user;
  if (!user) return ctx.unauthorized('You must be authenticated');
  const hasPermission = user.roles?.some(role =>
    role.permissions?.some(perm => perm.action === 'plugin::audit-log.read_audit_logs')
  );
  if (!hasPermission) return ctx.forbidden('Missing read_audit_logs permission');
  return next();
};
