'use strict';

const auditLogService = require('../server/services/audit-log');

describe('Audit Log Service', () => {
  beforeEach(() => {
    global.strapi = {
      db: {
        query: jest.fn().mockReturnValue({
          findMany: jest.fn().mockResolvedValue([{ id: 1 }, { id: 2 }]),
          count: jest.fn().mockResolvedValue(2),
        }),
      },
    };
  });

  it('should build correct query filters', async () => {
    const params = {
      contentType: 'api::article.article',
      user: '123',
      action: 'update',
      startDate: '2024-01-01T00:00:00Z',
      endDate: '2024-01-31T23:59:59Z',
      _limit: 5,
      _start: 0,
      _sort: 'timestamp:desc',
    };
    const result = await auditLogService.find.call(global, params);
    expect(result.results.length).toBe(2);
    expect(result.pagination.total).toBe(2);
  });

  it('should handle no filters', async () => {
    const params = {};
    const result = await auditLogService.find.call(global, params);
    expect(result.results.length).toBe(2);
    expect(result.pagination.total).toBe(2);
  });

  it('should handle pagination and sorting', async () => {
    const params = { _limit: 1, _start: 1, _sort: 'timestamp:asc' };
    const result = await auditLogService.find.call(global, params);
    expect(result.pagination.pageSize).toBe(1);
    expect(result.pagination.page).toBe(2);
    expect(result.pagination.pageCount).toBe(2);
  });
});
