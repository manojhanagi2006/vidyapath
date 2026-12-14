CREATE TABLE IF NOT EXISTS opportunities (
  id text PRIMARY KEY,
  name text NOT NULL,
  short_name text,
  provider_name text NOT NULL,
  provider_type text NOT NULL CHECK (provider_type IN ('central','state','private','csr')),
  opportunity_type text NOT NULL CHECK (opportunity_type IN ('scholarship','exam','scheme','internship','job')),
  benefit_summary text NOT NULL DEFAULT '',
  benefit_amount_annual numeric NOT NULL DEFAULT 0,
  deadline text NOT NULL DEFAULT 'rolling',
  deadline_note text,
  official_url text NOT NULL,
  verify_details_note boolean NOT NULL DEFAULT true,
  last_verified date,
  description text NOT NULL DEFAULT '',
  documents jsonb NOT NULL DEFAULT '[]'::jsonb,
  how_to_apply jsonb NOT NULL DEFAULT '[]'::jsonb,
  criteria jsonb NOT NULL DEFAULT '{}'::jsonb,
  source_url text,
  source_id text,
  last_checked_at timestamptz,
  status text NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','published','rejected','closed')),
  is_verified boolean NOT NULL DEFAULT false,
  contact_email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS opportunities_public_idx ON opportunities(status, opportunity_type);
CREATE INDEX IF NOT EXISTS opportunities_review_idx ON opportunities(created_at) WHERE status = 'pending_review';
