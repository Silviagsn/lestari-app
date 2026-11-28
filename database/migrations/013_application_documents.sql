ALTER TABLE applications
  ADD COLUMN cv_file_name text,
  ADD COLUMN cv_pdf bytea,
  ADD COLUMN cover_letter_file_name text,
  ADD COLUMN cover_letter_pdf bytea,
  ADD CONSTRAINT applications_cv_file_check CHECK (
    (cv_file_name IS NULL) = (cv_pdf IS NULL) AND
    (cv_pdf IS NULL OR octet_length(cv_pdf) BETWEEN 5 AND 5242880)
  ),
  ADD CONSTRAINT applications_cover_letter_file_check CHECK (
    (cover_letter_file_name IS NULL) = (cover_letter_pdf IS NULL) AND
    (cover_letter_pdf IS NULL OR octet_length(cover_letter_pdf) BETWEEN 5 AND 5242880)
  );
