-- Troostfinale en grote finale na elkaar in plaats van tegelijk. null = tegelijk
-- (zoals altijd); een getal (ook 0) = eerst de troostfinale, dan zoveel minuten
-- pauze, dan de grote finale. Alleen voor het getoonde schema en de aftelklok.
-- Run this in the Supabase SQL editor (Project → SQL Editor → New query).

alter table events
  add column if not exists pauze_between_finales_minutes int;
