CREATE TABLE IF NOT EXISTS registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  participant_name TEXT NOT NULL,
  college_name TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Painting', 'Crafts', 'Digital Art')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS unique_student_category
ON registrations (lower(college_name), lower(roll_number), category);
