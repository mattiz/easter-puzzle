alter publication supabase_realtime add table submissions;

-- Enable replica identity full so DELETE events include the old row data
alter table submissions replica identity full;
