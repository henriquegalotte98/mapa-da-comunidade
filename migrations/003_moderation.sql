ALTER TABLE reports ADD COLUMN IF NOT EXISTS moderation text NOT NULL DEFAULT 'Pendente' CHECK(moderation IN ('Pendente','Aprovado','Rejeitado'));
ALTER TABLE reports ADD COLUMN IF NOT EXISTS moderation_note varchar(1000) NOT NULL DEFAULT '';
ALTER TABLE reports ADD COLUMN IF NOT EXISTS approved_at timestamptz;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS response_due_at timestamptz;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS responded_at timestamptz;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS response_note varchar(1000) NOT NULL DEFAULT '';
ALTER TABLE reports ADD COLUMN IF NOT EXISTS deadline_notified boolean NOT NULL DEFAULT false;
ALTER TABLE disasters ADD COLUMN IF NOT EXISTS moderation text NOT NULL DEFAULT 'Pendente' CHECK(moderation IN ('Pendente','Aprovado','Rejeitado'));
ALTER TABLE disasters ADD COLUMN IF NOT EXISTS moderation_note varchar(1000) NOT NULL DEFAULT '';
ALTER TABLE disasters ADD COLUMN IF NOT EXISTS verification_method text CHECK(verification_method IS NULL OR verification_method IN ('Presencial','Videochamada'));
ALTER TABLE disasters ADD COLUMN IF NOT EXISTS verified_at timestamptz;
ALTER TABLE disasters ADD COLUMN IF NOT EXISTS verified_by uuid REFERENCES profiles(id);
CREATE TABLE IF NOT EXISTS report_followers (
 report_id uuid NOT NULL REFERENCES reports(id), profile_id uuid NOT NULL REFERENCES profiles(id),
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(report_id,profile_id)
);
CREATE TABLE IF NOT EXISTS moderation_events (
 id uuid PRIMARY KEY, report_id uuid REFERENCES reports(id), disaster_id uuid REFERENCES disasters(id),
 actor_id uuid NOT NULL REFERENCES profiles(id), actor_name varchar(80) NOT NULL,
 decision text NOT NULL, note varchar(1000) NOT NULL, method text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reports_moderation_idx ON reports(moderation,created_at);
CREATE INDEX IF NOT EXISTS disasters_moderation_idx ON disasters(moderation,created_at);
CREATE INDEX IF NOT EXISTS reports_response_due_idx ON reports(response_due_at,deadline_notified);
