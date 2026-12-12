CREATE TABLE workspaces (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  domain     text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id         uuid NOT NULL REFERENCES workspaces ON DELETE CASCADE,
  full_name            text NOT NULL,
  email                text NOT NULL UNIQUE,
  password_hash        text NOT NULL,
  role                 text NOT NULL
    CHECK (role IN ('admin','coordinator','member','viewer')),
  email_verified_at    timestamptz,
  must_change_password boolean NOT NULL DEFAULT false,  -- for later
  temp_expires_at      timestamptz,                     -- for later
  disabled_at          timestamptz,
  created_at           timestamptz NOT NULL DEFAULT now()
);

-- OTPs and email links. One row per user per purpose, so a reset link
-- can never be used to log in, and an OTP never cancels a reset link.
-- (already have the old table? run: DROP TABLE email_codes; first)
CREATE TABLE email_codes (
  user_id    uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  purpose    text NOT NULL CHECK (purpose IN ('otp','magic','reset')),
  code_hash  text NOT NULL,
  attempts   int  NOT NULL DEFAULT 0,
  sent_at    timestamptz NOT NULL DEFAULT now(),  -- for the 60 second wait
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (user_id, purpose)
);

CREATE INDEX ON email_codes (code_hash);  -- links are found by their hash

CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE INDEX ON sessions (user_id);
