# Audit Logging Plugin Design Note


## Architectural Overview
The plugin is designed as a Strapi plugin. It leverages Strapi’s global lifecycle hooks to capture all create, update, and delete operations, and persists audit records in a dedicated, indexed collection. A  filterable REST API is exposed for log retrieval, with strict RBAC enforcement.

### High-Level Flow
```mermaid
sequenceDiagram
  participant User
  participant API as Content API
  participant Strapi
  participant Plugin as Audit Log Plugin
  participant DB as Audit Log DB

  User->>API: Create/Update/Delete Content
  API->>Strapi: Process Request
  Strapi->>Plugin: Trigger Lifecycle Hook
  Plugin->>DB: Write Audit Log Entry
  User->>API: (Optional) Query /audit-logs
  API->>Plugin: Validate RBAC, Apply Filters
  Plugin->>DB: Query Audit Logs
  Plugin->>API: Return Paginated Logs
  API->>User: Respond with Logs
```

### Component Diagram
```mermaid
flowchart TD
  subgraph Strapi
    A[Content API]
    B[Lifecycle Hooks]
    C[Audit Log Plugin]
    D[RBAC Policy]
  end
  E[Audit Log DB]
  F[Client]

  F--REST/GraphQL-->A
  A--triggers-->B
  B--invokes-->C
  C--writes-->E
  F--/audit-logs-->C
  C--enforces-->D
  C--queries-->E
```

## Key Design Decisions
- **Plugin-based Isolation:** All audit logic is present in a plugin, ensuring separation of concerns and ease of maintenance.
- **Lifecycle Hook Coverage:** Hooks are registered globally, guaranteeing that all content changes are logged.
- **Efficient Querying:** Indexes are applied to key fields (content type, user, action, timestamp) to support high-performance filtering and pagination.
- **RBAC Enforcement:** Access to audit logs is controlled via `read_audit_logs`

## Data Model
- **contentType**: Name/UID of the content type
- **recordId**: Primary key of the affected record
- **action**: One of `create`, `update`, `delete`
- **timestamp**: ISO timestamp of the operation
- **user**: User ID or identifier (if available)
- **diff**: Changed fields or full payload, depending on action

## REST API
- **Endpoint:** `GET /audit-logs`
- **Filters:** contentType, user, action, date range
- **Pagination & Sorting:** Supported via query params
- **Access Control:** Only users with `read_audit_logs` permission
