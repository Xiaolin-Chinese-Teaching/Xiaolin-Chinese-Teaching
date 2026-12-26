# Xiaolin Chinese Teaching — Student accounts setup

This branch adds a Supabase-backed account foundation while preserving the existing website files and design.

## Included
- Email/password registration and sign-in.
- Google OAuth sign-in (after enabling Google in Supabase).
- Email verification and password reset.
- Student dashboard with profile and membership status.
- Admin dashboard, restricted by the database role.
- Supabase schema for profiles, roles, subscriptions, course access levels and cross-device lesson progress.
- Default role is always `student`; users cannot select their own teacher/admin role.

## 1. Create and configure Supabase
1. Create a project at https://supabase.com/dashboard.
2. Open **Project Settings → API** and copy the Project URL and anon/publishable key.
3. Edit `supabase-config.js` and replace the two placeholder strings. Only the public anon/publishable key belongs in this browser file. NEVER use the service_role key.
4. In **Authentication → URL Configuration**, add your GitHub Pages site URL to Site URL and Redirect URLs. Add:
   - `https://xiaolin-chinese-teaching.github.io/Xiaolin-Chinese-Teaching/student-dashboard.html`
   - `https://xiaolin-chinese-teaching.github.io/Xiaolin-Chinese-Teaching/student-login.html`
5. In **Authentication → Providers**, enable Email. For Google, enable the Google provider and configure its OAuth Client ID and Client Secret from Google Cloud Console. Add the Supabase callback URL shown in the provider settings to the Google OAuth authorized redirect URIs.

## 2. Create database tables and security
1. Open **SQL Editor** in Supabase.
2. Run all SQL in `supabase/schema.sql`.
3. Sign up using your own owner email on the new student login page.
4. In SQL Editor, promote that account to the first admin by running the final commented UPDATE statement in the schema after replacing `YOUR-ADMIN-EMAIL` with your verified email. Do not let students choose an admin role.

## 3. Deploy
1. Review and merge the pull request into `main`.
2. Wait for GitHub Pages to publish.
3. Visit `/student-login.html`, create a test account, verify the email and sign in.
4. Test Google sign-in after completing its provider setup.
5. Visit `/student-dashboard.html` and `/admin.html` with the respective account roles.

## 4. Premium membership and course protection — important
The database schema supports subscription records and checks active premium access. This initial branch does **not** activate payment collection or automatically issue subscriptions. The existing monthly USD 5.90 and yearly USD 59 prices are retained as proposed plans; no payment provider is connected.

An admin can record a manually verified membership in Supabase SQL, for example:
```sql
insert into public.subscriptions (user_id, plan, status, current_period_start, current_period_end)
values ('AUTH-USER-UUID', 'monthly', 'active', now(), now() + interval '1 month');
```

The current public course pages and YouTube embeds are static/public assets. A front-end login check alone cannot make those files or video URLs private. Before marking any existing course as premium, classify the course catalogue and move protected lesson content/URLs behind an authenticated server or protected storage delivery. The RLS policy on the new `courses` table is a secure starting point for course metadata, not a retrofit of all existing pages.

## 5. Learning progress
The new `student_progress` table is ready for authenticated, cross-device progress. Existing `localStorage` progress remains unchanged and is not automatically migrated. A follow-up integration should update `course.js` and the practice scripts to read/write progress using the signed-in user's ID.

## 6. Current limitations
- Supabase project URL/key must be configured by the site owner.
- Google OAuth requires provider credentials.
- Payments, recurring billing, refunds and automatic subscription webhooks are not implemented.
- Existing public learning content is not yet locked behind premium access.
- First administrator promotion is a one-time owner action in SQL.
