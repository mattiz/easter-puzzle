-- Seed children: Mats, Marie, Oda
insert into children (name, pin) values
  ('Ola', '1111'),
  ('Kari', '2222'),
  ('Nils', '3333');

-- Initialize group progress
insert into group_progress (id, current_step) values (1, 0);
