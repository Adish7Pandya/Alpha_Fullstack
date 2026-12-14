CREATE TABLE tenants (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  domain     text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE workspaces (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenants ON DELETE CASCADE,
  name       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id            uuid NOT NULL REFERENCES tenants ON DELETE CASCADE,
  full_name            text NOT NULL,
  email                text NOT NULL UNIQUE,
  password_hash        text NOT NULL,
  role                 text NOT NULL
    CHECK (role IN ('admin','coordinator','member','viewer')),
  email_verified_at    timestamptz,
  must_change_password boolean NOT NULL DEFAULT false,  -- for later
  temp_expires_at      timestamptz,                     -- for later
  disabled_at          timestamptz,
  google_sub           text UNIQUE,   -- Google's id for this person
  created_at           timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE email_codes (
  user_id    uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  purpose    text NOT NULL CHECK (purpose IN ('otp','magic','reset')),
  code_hash  text NOT NULL,
  attempts   int  NOT NULL DEFAULT 0,
  sent_at    timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (user_id, purpose)
);

CREATE INDEX ON email_codes (code_hash);

CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE INDEX ON sessions (user_id);
