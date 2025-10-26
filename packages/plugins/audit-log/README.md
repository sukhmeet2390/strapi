# Strapi Audit Log Plugin

## Overview
This plugin provides automated audit logging for all content changes performed through Strapi’s Content API. It captures key metadata for every create, update, and delete operation, and exposes a REST endpoint for retrieving and filtering audit logs.

## Features
- **Automated Logging:** Logs all create, update, and delete actions on content types (except those excluded by config).
- **Metadata Captured:**
  - Content type name and record ID
  - Action type (create, update, delete)
  - Timestamp
  - User (if authenticated)
  - Changed fields or full payload (diff)
- **REST API:** `/audit-logs` endpoint supports filtering by content type, user, action, date range, pagination, and sorting.
- **Access Control:** Only users with `read_audit_logs` permission can access the endpoint.
- **Configurable:** Enable/disable logging and exclude specific content types via config.

## Architecture
- **Lifecycle Hooks:** The plugin subscribes to Strapi’s global lifecycles to capture all content changes.
- **Audit Log Model:** Stores logs in a dedicated `audit_logs` collection with indexes for efficient querying.
- **REST API:** Exposes endpoint for querying logs, with RBAC enforced by a policy.

## Installation
1. Place the plugin in your Strapi project under `packages/strapi-plugin-audit-log`.
2. Add the plugin to your Strapi config/plugins.js:

```js
module.exports = {
  'audit-log': {
    enabled: true,
    config: {
      enabled: true,
      excludeContentTypes: [],
    },
  },
};
```

3. Run Strapi migrations to create the `audit_logs` table/collection.

## Configuration
- `auditLog.enabled` (boolean): Enable or disable audit logging globally.
- `auditLog.excludeContentTypes` (array): List of content types to exclude from logging.

## API Usage
### Endpoint
`GET /audit-logs`

### Query Parameters
- `contentType`: Filter by content type
- `user`: Filter by user ID
- `action`: Filter by action type (`create`, `update`, `delete`)
- `startDate`, `endDate`: Filter by date range (ISO format)
- `_limit`, `_start`: Pagination
- `_sort`: Sorting (e.g. `timestamp:desc`)

### Example
```
GET /audit-logs?contentType=api::article.article&action=update&_limit=10&_sort=timestamp:desc
```

## Access Control
Only users with the `read_audit_logs` permission (as determined by your RBAC setup) can access the audit log endpoint.

## Plugin Folder Structure & Details

### server/
The main backend logic for the plugin. Contains all subfolders below.

#### server/bootstrap/
- **Purpose:** Reserved for logic that runs once at Strapi startup (e.g., data initialization, scheduled jobs, migrations).
- **Current State:** TBD - Contains an empty `index.js` as a placeholder, for future.

#### server/config/
- **Purpose:** Holds plugin configuration and validation logic.
- **Details:** `config.js` defines default config and a validator for options like enabling/disabling logging and excluding content types.

#### server/content-types/
- **Purpose:** Defines the audit log data model.
- **Details:** Contains `audit-log/schema.json` (the collection schema) and `index.js` (exports the schema for Strapi to consume).

#### server/controllers/
- **Purpose:** Handles incoming API requests.
- **Details:** `audit-log.js` implements the `/audit-logs` endpoint logic. `index.js` aggregates controllers for scalability.

#### server/services/
- **Purpose:** Business logic and data access for audit logs.
- **Details:** `audit-log.js` implements filtering, pagination, and querying. `index.js` aggregates services.

#### server/routes/
- **Purpose:** Defines API routes for the plugin.
- **Details:** `audit-log.js` defines the `/audit-logs` endpoint. `index.js` aggregates routes for scalability.

#### server/policies/
- **Purpose:** Access control for plugin endpoints.
- **Details:** `can-read-audit-logs.js` restricts access to users with the `read_audit_logs` permission.

#### server/lifecycles/
- **Purpose:** Hooks into Strapi’s global content-type lifecycle events.
- **Details:** `index.js` subscribes to create, update, and delete events to generate audit log entries automatically.

#### server/index.js
- **Purpose:** Main entry point for the plugin’s backend logic.
- **Details:** Aggregates and exports all submodules (register, bootstrap, config, routes, controllers, contentTypes, services, policies) for Strapi to load.

#### server/register.js
- **Purpose:** Registers plugin-specific logic with Strapi (e.g., subscribing to lifecycles).
- **Details:** Subscribes the audit log lifecycle hooks globally.


## Usage Examples

### Example: Query Audit Logs by Content Type and Action
```
GET /audit-logs?contentType=api::article.article&action=update&_limit=10&_sort=timestamp:desc
```

### Example: Filter by User and Date Range
```
GET /audit-logs?user=123&startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z
```

### Example: Paginate and Sort
```
GET /audit-logs?_limit=5&_start=10&_sort=timestamp:asc
```


## Test
```
npx jest --config packages/plugins/audit-log/jest.config.js
```
