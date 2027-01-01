-- The security advisor's "Function Search Path Mutable": this helper of the
-- Stripe billing functions had no fixed search_path. It uses nothing but
-- built-in names, so an empty one is enough. Behaviour is unchanged.
-- Applied to Development and Production on 1 January 2027.
alter function private.uuid_or_null(text) set search_path = '';
