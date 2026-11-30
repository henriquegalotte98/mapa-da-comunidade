CREATE TABLE IF NOT EXISTS profiles (
 id uuid PRIMARY KEY, name varchar(80) NOT NULL, role text NOT NULL CHECK (role IN ('citizen','representative')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash text PRIMARY KEY, profile_id uuid NOT NULL REFERENCES profiles(id),
 expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS upload_intents (
 id uuid PRIMARY KEY, profile_id uuid NOT NULL REFERENCES profiles(id), public_id text UNIQUE NOT NULL,
 mime text NOT NULL, max_bytes integer NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS reports (
 id uuid PRIMARY KEY, author_id uuid NOT NULL REFERENCES profiles(id), category text NOT NULL,
 description varchar(500) NOT NULL, lat double precision NOT NULL CHECK (lat BETWEEN -90 AND 90),
 lng double precision NOT NULL CHECK (lng BETWEEN -180 AND 180), image_url text NOT NULL, image_public_id text NOT NULL UNIQUE,
 status text NOT NULL CHECK (status IN ('Registrado','Em análise','Em atendimento','Encaminhado','Resolvido','Encerrado sem solução')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS history (
 seq bigserial PRIMARY KEY, id uuid NOT NULL UNIQUE, report_id uuid NOT NULL REFERENCES reports(id),
 actor_id uuid NOT NULL REFERENCES profiles(id), actor_name varchar(80) NOT NULL, previous_status text,
 new_status text NOT NULL, note varchar(1000) NOT NULL DEFAULT '', destination varchar(1000) NOT NULL DEFAULT '',
 reason varchar(1000) NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (new_status <> 'Encaminhado' OR length(trim(destination)) > 0),
 CHECK (new_status <> 'Encerrado sem solução' OR length(trim(reason)) > 0)
);
CREATE INDEX IF NOT EXISTS history_report_idx ON history(report_id,seq);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);
