ALTER TABLE applications
  ADD COLUMN interview_at timestamptz,
  ADD COLUMN interview_meet_url text,
  ADD CONSTRAINT applications_interview_schedule_check CHECK (
    (interview_at IS NULL AND interview_meet_url IS NULL)
    OR (status = 'interview' AND interview_at IS NOT NULL AND interview_meet_url IS NOT NULL
      AND interview_meet_url ~ '^https://meet\.google\.com/[a-z]{3}-[a-z]{4}-[a-z]{3}$')
  );
