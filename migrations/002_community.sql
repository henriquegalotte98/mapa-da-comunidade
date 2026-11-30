ALTER TABLE profiles ADD COLUMN IF NOT EXISTS organization varchar(120) NOT NULL DEFAULT '';
ALTER TABLE history ADD COLUMN IF NOT EXISTS actor_organization varchar(120) NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS accounts (
 profile_id uuid PRIMARY KEY REFERENCES profiles(id), login varchar(80) UNIQUE NOT NULL,
 password_hash text NOT NULL, recovery_hash text NOT NULL, disabled boolean NOT NULL DEFAULT false
);
ALTER TABLE reports ADD COLUMN IF NOT EXISTS cancelled_at timestamptz;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS cancel_reason varchar(1000) NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS corrections (
 id uuid PRIMARY KEY, report_id uuid NOT NULL REFERENCES reports(id), author_id uuid NOT NULL REFERENCES profiles(id),
 note varchar(1000) NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS disasters (
 id uuid PRIMARY KEY, author_id uuid NOT NULL REFERENCES profiles(id), kind varchar(60) NOT NULL,
 title varchar(120) NOT NULL, description varchar(2000) NOT NULL, needs jsonb NOT NULL DEFAULT '[]'::jsonb,
 lat double precision NOT NULL CHECK (lat BETWEEN -90 AND 90), lng double precision NOT NULL CHECK (lng BETWEEN -180 AND 180),
 image_url text, image_public_id text, status text NOT NULL DEFAULT 'Aberta' CHECK(status IN ('Aberta','Encerrada')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS conversations (
 id uuid PRIMARY KEY, disaster_id uuid NOT NULL REFERENCES disasters(id), owner_id uuid NOT NULL REFERENCES profiles(id),
 helper_id uuid NOT NULL REFERENCES profiles(id), owner_read_at timestamptz, helper_read_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(disaster_id,helper_id), CHECK(owner_id <> helper_id)
);
CREATE TABLE IF NOT EXISTS offers (
 id uuid PRIMARY KEY, disaster_id uuid NOT NULL REFERENCES disasters(id), helper_id uuid NOT NULL REFERENCES profiles(id),
 conversation_id uuid NOT NULL REFERENCES conversations(id), kind varchar(20) NOT NULL CHECK(kind IN ('Materiais','Mão de obra')),
 description varchar(1000) NOT NULL, status text NOT NULL DEFAULT 'Oferecida' CHECK(status IN ('Oferecida','Aceita','Recusada','Concluída','Cancelada')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS messages (
 seq bigserial PRIMARY KEY, id uuid UNIQUE NOT NULL, conversation_id uuid NOT NULL REFERENCES conversations(id),
 sender_id uuid NOT NULL REFERENCES profiles(id), content varchar(2000) NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS notifications (
 id uuid PRIMARY KEY, profile_id uuid NOT NULL REFERENCES profiles(id), kind varchar(30) NOT NULL,
 title varchar(160) NOT NULL, body varchar(500) NOT NULL DEFAULT '', report_id uuid REFERENCES reports(id),
 disaster_id uuid REFERENCES disasters(id), conversation_id uuid REFERENCES conversations(id),
 created_at timestamptz NOT NULL DEFAULT now(), read_at timestamptz
);
CREATE INDEX IF NOT EXISTS conversations_owner_idx ON conversations(owner_id);
CREATE INDEX IF NOT EXISTS conversations_helper_idx ON conversations(helper_id);
CREATE INDEX IF NOT EXISTS messages_conversation_idx ON messages(conversation_id,seq);
CREATE INDEX IF NOT EXISTS notifications_profile_idx ON notifications(profile_id,created_at);
