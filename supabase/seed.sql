-- Seed children: Mats, Marie, Oda
insert into children (name, pin) values
  ('Mats', '4821'),
  ('Marie', '3947'),
  ('Oda', '6253');

-- Initialize group progress
insert into group_progress (id, current_step) values (1, 0);
