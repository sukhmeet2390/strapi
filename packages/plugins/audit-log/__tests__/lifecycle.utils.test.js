'use strict';

const { getDiff, createAuditLog } = require('../server/lifecycles/utils');

describe('Audit Log Lifecycle Utilities', () => {
  const strapi = {
    db: {
      query: jest.fn().mockReturnValue({
        create: jest.fn().mockResolvedValue({}),
        createMany: jest.fn().mockResolvedValue({}),
      }),
    },
  };

  it('getDiff should return correct diff for create', () => {
    const newArticle = { id: 1, title: 'Hello World', content: 'Test content' };
    const diff = getDiff('create', {}, newArticle);
    expect(diff).toEqual({ new: newArticle });
  });

  it('getDiff should return correct diff for update', () => {
    const before = { title: 'Old Title', content: 'Old content' };
    const after = { id: 2, title: 'New Title', content: 'Updated content' };
    const diff = getDiff('update', { data: before }, after);
    expect(diff).toEqual({ before, after });
  });

  it('getDiff should return correct diff for delete', () => {
    const where = { id: 3 };
    const diff = getDiff('delete', { where }, null);
    expect(diff).toEqual({ old: where });
  });

  it('createAuditLog should call create for single entry', async () => {
    const entry = {
      contentType: 'api::article.article',
      recordId: '1',
      action: 'create',
      user: '42',
      diff: { new: { id: 1, title: 'Hello World', content: 'Test content' } },
      timestamp: new Date().toISOString(),
    };
    const spy = jest.spyOn(strapi.db.query('plugin::audit-log.audit-log'), 'create');
    await createAuditLog(strapi, entry);
    expect(spy).toHaveBeenCalledWith({ data: entry });
  });

  it('createAuditLog should call createMany for multiple entries', async () => {
    const entries = [
      {
        contentType: 'api::article.article',
        recordId: '1',
        action: 'create',
        user: '42',
        diff: { new: { id: 1, title: 'Hello World', content: 'Test content' } },
        timestamp: new Date().toISOString(),
      },
      {
        contentType: 'api::article.article',
        recordId: '2',
        action: 'update',
        user: '43',
        diff: { before: { title: 'Old' }, after: { id: 2, title: 'New' } },
        timestamp: new Date().toISOString(),
      },
    ];
    const spy = jest.spyOn(strapi.db.query('plugin::audit-log.audit-log'), 'createMany');
    await createAuditLog(strapi, entries);
    expect(spy).toHaveBeenCalledWith({ data: entries });
  });
});
