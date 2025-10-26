// Audit Log Route
module.exports = [
  {
    method: 'GET',
    path: '/audit-logs',
    handler: 'audit-log.find',
    config: {
      policies: ['plugin::audit-log.can-read-audit-logs'],
      auth: true,
    },
  },
];
