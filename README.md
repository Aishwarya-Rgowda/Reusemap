# ReUseMap
A community reuse and giveaway website: list useful items for free, discover items, and send requests to givers.

## Publish the website
Open **Settings → Pages** in this repository. Choose **Deploy from a branch**, select **main** and **/(root)**, then Save. GitHub Pages will show the public URL.

## Enable shared accounts and listings
GitHub Pages hosts the frontend only. To share accounts, listings and requests across visitors, create a free Supabase project, run `supabase/schema.sql` in SQL Editor, then add your Project URL and anon/publishable key to the constants at the top of `app.js`. Never put a service-role key in browser code. Until configured, preview examples are shown; preview-created items are not shared with other visitors. Free-plan quotas apply.

## Safety and status
This is an early MVP with browsing, search, category filters, account UI, listing form and request form. Shared account/database functions require Supabase setup. It is not a verified marketplace; meet in public, protect personal information, inspect items, and do not list unsafe or prohibited goods. Add moderation, reporting and request-management tools before scaling.