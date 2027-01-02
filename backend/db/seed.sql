-- Seed 1 event for each of the 8 default Serving Board categories

INSERT INTO events (creator_id, is_seeded, category, title, description, event_date, spots_filled, spots_total, created_by)
VALUES
  (NULL, TRUE, 'Worship', 'Sunday Worship Team', 'Lead the congregation in praise through vocals and instruments.', '2027-01-03', 0, 10, NULL),
  (NULL, TRUE, 'Outreach', 'Community Food Drive', 'Sort donations and serve hot meals to families in our neighborhood.', '2027-01-09', 0, 20, NULL),
  (NULL, TRUE, 'Media', 'Livestream & Camera Crew', 'Capture the Sunday service on camera and manage the live broadcast.', '2027-01-03', 0, 6, NULL),
  (NULL, TRUE, 'Cleaning', 'Sanctuary Reset & Clean-Up', 'Tidy rows, wipe down shared spaces, and prepare the hall for Sunday.', '2027-01-02', 0, 12, NULL),
  (NULL, TRUE, 'Kids', 'Sunday School Helpers', 'Lead Bible stories, crafts, and welcoming activities for children.', '2027-01-03', 0, 8, NULL),
  (NULL, TRUE, 'Coordinators', 'Service Floor Coordinators', 'Guide volunteers, manage check-ins, and keep service flow on schedule.', '2027-01-03', 0, 5, NULL),
  (NULL, TRUE, 'Sound', 'Sound & Audio Mixing', 'Run stage microphones, monitors, and balanced sanctuary audio.', '2027-01-03', 0, 4, NULL),
  (NULL, TRUE, 'Admin', 'Welcome Desk & Registration', 'Greet new guests, manage weekly rosters, and answer service questions.', '2027-01-10', 0, 4, NULL);
