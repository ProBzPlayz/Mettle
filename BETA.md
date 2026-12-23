# Mettle · free beta

Public pages show the catalogue and outlines. Lessons, saved courses, the dashboard and account settings require a verified member. The first ten public email verifications get access. A separate seat is reserved for the owner's email even if the owner joins last. The limit counts verified accounts, not unique people. Anyone with the link may take a public place. Unverified requests do not count. The beta does not collect payment details.

## Connect a dedicated Supabase project

1. Create a fresh Supabase project for Mettle. Use a separate project for staging so testing does not consume real places. Keep the database password, secret key, service role and mail credentials private. The application only needs the project URL and publishable key.
2. In the Supabase SQL editor paste [supabase/beta.sql](supabase/beta.sql). Replace the single uppercase `REPLACE-ME@example.com` value in the INSERT with your own email inside the editor. Run the entire transaction once **before creating any Auth users**. The placeholder fails closed. Do not commit your address. The script adds a trigger to auth.users so use a dedicated project. Do not run tests/beta.sql on Supabase.
3. In Authentication enable email sign-ups and require email confirmation. Keep anonymous sign-ins, phone and other providers disabled. Use [email OTP](https://supabase.com/docs/guides/auth/auth-email-passwordless) with six digits and a ten-minute expiry. Set both the Magic Link and Confirm signup templates to include the following body. Remove sign-in links. Use a subject such as “Your Mettle code”.

   ```html
   <h2>Your Mettle code</h2>
   <p>Enter this code on the page where you requested it.</p>
   <p style="font-size:28px;letter-spacing:4px">{{ .Token }}</p>
   <p>It expires in ten minutes. Do not share it. If you did not request a code, ignore this email.</p>
   ```

4. Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) with a verified sender for external testers. The default mail service is restricted to project team addresses. Review [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits) and sender quotas for onboarding and return visits. Auth requests originate from the site server. Apply host rate limits to POST /api/account with care because workbook saves share this endpoint. Set the Auth Site URL to the actual HTTPS site.
5. Set these environment variables privately on the Next.js server. For local use create an ignored .env.local and restart the development server. The deployment must run Next.js with Node support. Do not use a static export.

   | Variable | Value |
   |---|---|
   | SITE_URL | Exact browser origin including scheme and port, e.g. http://127.0.0.1:3000 locally. Redirect other domains to the canonical HTTPS origin in production. |
   | SUPABASE_URL | Project URL from Connect, e.g. https://PROJECTREF.supabase.co |
   | SUPABASE_PUBLISHABLE_KEY | Publishable key from API Keys |
   | SUPPORT_EMAIL | A monitored public support email |

6. Review the draft policies, retention and support details before inviting people. On staging verify a real signup email and returning login, expiry, sign-out, a second device, saving an exercise, a simultaneous last-place race and an attempted twelfth account. Verify private pages are never cached by the host. On the actual beta sign up with the reserved address at /signup, check the dashboard counter and then share /signup. Never share codes.

## Data and operations

A new verification updates one counter row in the same transaction as the Auth change. Returning members do not spend a second place. The owner uses seat 0. Existing testers retain access after the ten places fill. Deleting a tester does not recycle their place. For deletion requests verify identity first, then remove the user through Supabase Auth. The membership and saved state cascade on deletion. Decide the appropriate backup retention before launch. Never reset the counter on a live project.

Workbook answers, progress, bookmarks, preferences and optional display name sync to a private member record. The app never imports previous local drafts automatically. Wait for Saved before switching devices. On a conflict copy unsaved edits before reloading. Public resource files stay public. This is self-paced practice, not a trusted grading or certification system. Login recovery uses the same email verification process. Keep the owner's mailbox protected.

## Local checks

- With no Supabase configuration, private routes require login and the form reports unavailable. To author courses offline set METTLE_LOCAL_PREVIEW=1 only in development with both Supabase variables unset. This enables the original per-browser progress store and legacy course browser suite. Production ignores the flag.
- Run npm test, npm run check and npm run validate.
- For the isolated Chrome test only, start a **separate local dev process** with SITE_URL=http://127.0.0.1:3224, SUPABASE_URL=http://127.0.0.1:4235 and SUPABASE_PUBLISHABLE_KEY=test-only, using npm run dev -- --hostname 127.0.0.1 --port 3224. In another terminal set CHROME=1 and run node tests/accounts.mjs. Stop this server after the test. The test supplies its own temporary loopback Auth fixture. It never sends email.
- Run the SQL assertions only in a disposable empty PostgreSQL database. Replace the migration marker in tests/beta.sql with the contents of supabase/beta.sql, substituting owner@example.org for the uppercase placeholder in the inserted migration.
