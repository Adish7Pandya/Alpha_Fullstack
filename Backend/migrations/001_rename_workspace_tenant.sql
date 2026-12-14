BEGIN;

ALTER TABLE workspaces RENAME TO tenants;
ALTER TABLE users RENAME COLUMN workspace_id TO tenant_id;

CREATE TABLE workspaces (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenants ON DELETE CASCADE,
  name       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMIT;
