-- Published reviews use the caller's row policies instead of view-owner privileges.
create policy feedback_published_read on public.platform_feedback
 for select to anon, authenticated
 using (kind='review' and consent and status='published');
grant select (id, display_name, body, created_at, kind, consent, status)
 on public.platform_feedback to anon;
alter view public.published_platform_reviews set (security_invoker=true, security_barrier=true);
-- This event trigger is invoked by PostgreSQL, never by a browser client.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
