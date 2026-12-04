# ReUseMap setup

## 1. Create the free backend
1. Open https://supabase.com and sign in.
2. Create a project on the Free plan.
3. Open SQL Editor -> New query.
4. Copy all of `supabase/schema.sql` from this repository, paste it into the editor, and click Run.

## 2. Connect the website
1. In Supabase, open Project Settings -> API.
2. Copy the Project URL and the Publishable key (or legacy anon key).
3. Open `app.js` in this repository.
4. Replace the two placeholder strings at the top:
   - `PASTE_YOUR_SUPABASE_PROJECT_URL`
   - `PASTE_YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY`
5. Commit the change. Never use the service_role key.

## 3. Enable GitHub Pages
In the repository, open Settings -> Pages. Under Build and deployment choose Deploy from a branch, select `main` and `/ (root)`, then Save. The site will be served from this repository's Pages URL after GitHub finishes publishing.

## 4. Auth redirect
In Supabase Authentication -> URL Configuration, set Site URL to the published GitHub Pages URL and add that URL to Redirect URLs.

## Current limitations
This is an MVP starter, not yet a fully moderated public marketplace. Before inviting lots of people, add owner inbox/dashboard, report/block tools, listing moderation, and test auth, uploads, and requests with separate accounts. Free services have quotas and can change their limits.