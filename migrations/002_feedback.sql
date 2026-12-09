-- Zpětná vazba z appky (tlačítko na každé stránce, otázka po odeslání poptávky, poznatky architektky).
-- Kopie jde i jako issue do soukromého repa se zpětnou vazbou (když je nastavený FEEDBACK_GITHUB_TOKEN).
CREATE TABLE feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL,              -- chyba | napad | dojem | otazka
  question text,                   -- u odpovědi na otázku její znění
  rating text,                     -- palec: nahoru | dolu (jen u otázky)
  message text,
  who text,                        -- nepovinné „Kdo jste“ (demo účet je sdílený)
  od text,                         -- osobní odkaz ?od=jmeno (cookie)
  channel text,                    -- kanál z cookie (?ref= / utm_*)
  lead_id uuid REFERENCES leads (id) ON DELETE SET NULL,
  page_url text,
  app_version text,
  account text,
  role text,
  user_agent text,
  viewport text,
  last_error text,
  github_issue_url text
);

CREATE INDEX feedback_created_at_idx ON feedback (created_at DESC);

-- Poznatek architektky po proběhlé schůzce: co by příště pomohlo vědět předem.
ALTER TABLE leads ADD COLUMN prep_wish text;
