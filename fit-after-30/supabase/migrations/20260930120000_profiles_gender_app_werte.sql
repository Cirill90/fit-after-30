-- Die App speichert das Geschlecht als 'Mann', 'Frau', 'Divers' oder 'Keine Angabe'
alter table public.profiles drop constraint if exists profiles_gender_check;
alter table public.profiles add constraint profiles_gender_check check (gender in ('', 'Mann', 'Frau', 'Divers', 'Keine Angabe'));
