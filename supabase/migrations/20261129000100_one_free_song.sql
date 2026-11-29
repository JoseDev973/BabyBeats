-- New accounts got 1 starting credit on top of the free first song (which
-- reserve_song_audio already charges 0 for), so every signup made 2 free songs
-- while the site promises one. New accounts now start at 0 credits; existing
-- balances are untouched.
alter table public.profiles alter column credits set default 0;
