create or replace function public.articles_guard_editorial_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is null or public.has_role(auth.uid(), 'admin') then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.featured := false;
    new.published_at := null;
    new.author_name := coalesce((select display_name from public.profiles where id = auth.uid()), 'Contributor');
  else
    new.featured := old.featured;
    new.published_at := old.published_at;
    new.author_name := old.author_name;
    new.author_id := old.author_id;
    new.slug := old.slug;
  end if;
  return new;
end $$;

drop trigger if exists articles_guard_editorial_fields on public.articles;
create trigger articles_guard_editorial_fields
  before insert or update on public.articles
  for each row execute function public.articles_guard_editorial_fields();

drop policy if exists "Authors delete own" on public.articles;
create policy "Authors delete own" on public.articles
  for delete to authenticated
  using (auth.uid() = author_id and status <> 'published');