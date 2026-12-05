-- Jedna tabulka leadů. Přihlašuje se jen admin (Neon Auth), klienti jsou anonymní.
-- Oprávnění hlídá server (veřejný zápis přes server action, čtení a úpravy jen po přihlášení).
CREATE TYPE lead_product AS ENUM ('konzultace', 'mininavrh');
CREATE TYPE lead_status AS ENUM ('nova', 'kontaktovano', 'domluveno', 'probehlo', 'zruseno', 'no_show');

CREATE TABLE leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  product lead_product NOT NULL,
  status lead_status NOT NULL DEFAULT 'nova',
  channel text NOT NULL DEFAULT 'direct',
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  space_type text NOT NULL,
  problem_description text NOT NULL,
  location_area text NOT NULL,
  preferred_times text NOT NULL,
  photo_urls text[] NOT NULL DEFAULT '{}', -- klíče objektů v bucketu lead-photos
  notes text,
  satisfaction int CHECK (satisfaction BETWEEN 1 AND 10),
  bought_mininavrh boolean
);

CREATE INDEX leads_created_at_idx ON leads (created_at DESC);
