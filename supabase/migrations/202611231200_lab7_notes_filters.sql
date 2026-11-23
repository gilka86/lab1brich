
ALTER TABLE public.notes
  DROP CONSTRAINT IF EXISTS notes_category_id_fkey;

ALTER TABLE public.notes
  ADD CONSTRAINT notes_category_id_fkey
  FOREIGN KEY (category_id)
  REFERENCES public.categories(id)
  ON UPDATE CASCADE
  ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS notes_owner_status_idx
  ON public.notes(owner_id, status);

CREATE INDEX IF NOT EXISTS notes_category_id_idx
  ON public.notes(category_id);
