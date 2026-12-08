-- Admin-editable team name. Null falls back to "<team_number>팀" in the UI.
alter table public.event_teams
  add column if not exists name text
  check (name is null or char_length(name) between 1 and 40);
