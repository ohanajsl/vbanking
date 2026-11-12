alter table "user" enable row level security;
alter table "session" enable row level security;
alter table "account" enable row level security;
alter table "verification" enable row level security;

revoke all on table "user", "session", "account", "verification" from anon, authenticated;

revoke all on all tables in schema public from anon;