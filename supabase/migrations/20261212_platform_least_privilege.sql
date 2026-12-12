-- Reduce automatically inherited table privileges; preserve application operations and RLS.
revoke truncate, references, trigger on table
 public.platform_admins, public.platform_features, public.platform_feedback,
 public.platform_daily_counts, public.platform_materials, public.teacher_state
from anon, authenticated;
