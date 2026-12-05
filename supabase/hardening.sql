-- Run after schema.sql. Applied to IceLinq as restrict_anonymous_permission_helpers.
revoke execute on function public.is_platform_admin(), public.can_access_org(uuid) from anon;
