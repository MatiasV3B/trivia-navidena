-- Ejecuta este script en el SQL Editor de Supabase después de Navidad
-- para eliminar por completo todo lo creado para la Trivia Navideña.

do $$
begin
  alter publication supabase_realtime drop table public.trivia_rooms;
exception when undefined_object or undefined_table then null;
end $$;

do $$
begin
  alter publication supabase_realtime drop table public.trivia_players;
exception when undefined_object or undefined_table then null;
end $$;

drop function if exists public.trivia_host_action(text, text, jsonb);
drop function if exists public.trivia_submit_answer(uuid, int);
drop function if exists public.trivia_internal_reveal(text);
drop function if exists public.trivia_heartbeat(uuid);
drop function if exists public.trivia_join_player(uuid, text, text);
drop function if exists public.trivia_verify_host_pin(text);
drop function if exists public.trivia_get_server_time();

drop view if exists public.trivia_questions_public;

drop table if exists public.trivia_answers cascade;
drop table if exists public.trivia_players cascade;
drop table if exists public.trivia_rooms cascade;
drop table if exists public.trivia_room_secrets cascade;
drop table if exists public.trivia_questions cascade;
