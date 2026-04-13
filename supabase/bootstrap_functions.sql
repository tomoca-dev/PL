create or replace function public.create_organization_for_current_user(
  org_name text,
  org_slug text default null,
  org_country text default 'Ethiopia',
  org_currency text default 'ETB'
)
returns public.organizations
language plpgsql
security definer
as $$
declare
  new_org public.organizations;
  final_slug text;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  final_slug := coalesce(
    org_slug,
    lower(regexp_replace(org_name, '[^a-zA-Z0-9]+', '-', 'g'))
  );

  if exists (select 1 from public.organizations where slug = final_slug) then
    final_slug := final_slug || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
  end if;

  insert into public.organizations (name, slug, country, base_currency, created_by)
  values (org_name, final_slug, org_country, org_currency, auth.uid())
  returning * into new_org;

  insert into public.organization_members (organization_id, user_id, role)
  values (new_org.id, auth.uid(), 'owner')
  on conflict (organization_id, user_id) do nothing;

  return new_org;
end;
$$;

create or replace function public.get_my_organizations()
returns table (
  organization_id uuid,
  organization_name text,
  slug text,
  role public.app_role,
  base_currency text
)
language sql
stable
as $$
  select
    o.id,
    o.name,
    o.slug,
    om.role,
    o.base_currency
  from public.organization_members om
  join public.organizations o on o.id = om.organization_id
  where om.user_id = auth.uid()
  order by o.created_at asc;
$$;
