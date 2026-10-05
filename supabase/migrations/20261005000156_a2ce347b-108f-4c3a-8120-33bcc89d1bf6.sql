ALTER TABLE public.movie_ratings ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.movie_ratings ADD COLUMN IF NOT EXISTS device_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS movie_ratings_device_uniq ON public.movie_ratings (device_id, media_type, tmdb_id);
ALTER TABLE public.movie_comments ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.movie_comments ADD COLUMN IF NOT EXISTS device_id TEXT;
ALTER TABLE public.movie_comments ADD COLUMN IF NOT EXISTS author_name TEXT;