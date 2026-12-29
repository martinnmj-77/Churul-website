# Churul order setup

Use the production Supabase project and a verified owner account. Do not put customer information, passwords, privileged keys or admin addresses in Git.

1. Run orders.sql in Supabase SQL Editor. The private tables have no client read policies. The only customer operation is a validated, rate-limited form submission. Read and update functions check the authenticated owner ID.
2. In Authentication → Users, create or locate the intended admin. Confirm the email address with the owner and ensure they control the account. Use a unique password. Disable public signup on a dedicated project. Do not change global Auth settings on a shared project.
3. In the SQL Editor, replace the placeholder below with the verified owner's email address. The query must return one row. An existing different owner cannot be overwritten by this command.

```sql
insert into churul_private.owner(user_id)
select id from auth.users
where lower(email)=lower('VERIFIED_OWNER_EMAIL') and email_confirmed_at is not null
on conflict do nothing returning user_id;
select public.churul_ready();
```

4. Configure SUPABASE_URL (https://PROJECT.supabase.co) and SUPABASE_PUBLISHABLE_KEY (sb_publishable_...) in the Vercel project's Production environment and redeploy. Never use a secret or service-role key. Until configured, the site retains the original WhatsApp enquiry flow. After configuration, an error blocks the handoff so customers can retry.
5. Sign in at /admin/ with the verified account. Check a sample enquiry, change its status and verify the CSV export. Payment statuses are manual. No payment is taken. Do not use the RSVP demo for customer orders. The dashboard keeps the access token in memory only. Refreshing requires sign-in.
