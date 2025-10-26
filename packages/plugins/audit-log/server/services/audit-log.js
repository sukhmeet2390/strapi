
module.exports = {
  async find(params) {
    const {
      contentType,
      user,
      action,
      startDate,
      endDate,
      _limit = 20,
      _start = 0,
      _sort = 'timestamp:desc',
    } = params;
    const where = {};
    if (contentType) where.contentType = contentType;
    if (user) where.user = user;
    if (action) where.action = action;
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.$gte = startDate;
      if (endDate) where.timestamp.$lte = endDate;
    }
    const [logs, count] = await Promise.all([
      strapi.db.query('plugin::audit-log.audit-log').findMany({
        where,
        limit: Number(_limit),
        offset: Number(_start),
        orderBy: _sort.split(',').map(s => {
          const [field, order] = s.split(':');
          return { [field]: order };
        }),
      }),
      strapi.db.query('plugin::audit-log.audit-log').count({ where }),
    ]);
    return {
      results: logs,
      pagination: {
        total: count,
        pageSize: Number(_limit),
        page: Math.floor(Number(_start) / Number(_limit)) + 1,
        pageCount: Math.ceil(count / Number(_limit)),
      },
    };
  },
};
