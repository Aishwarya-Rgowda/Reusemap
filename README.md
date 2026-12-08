# ReUseMap

**Give useful things a second life.** ReUseMap is a free community reuse platform where people can list items they no longer need, discover available items, and request them from their owners.

## Features
- Browse available listings with keyword search and category filters.
- Create an account and sign in with Supabase Auth.
- Publish free listings with a category, description and general pickup area.
- Send one request per item; duplicate requests are blocked by the database.
- Personal dashboard with listing counts, received requests and sent requests.
- Listing owners can accept or decline requests, mark items as claimed, or remove listings.
- Optional multilingual AI helper through a Supabase Edge Function.
- Responsive layout for desktop and mobile.
- Row Level Security protects listing and request data.

## Stack
HTML, CSS, vanilla JavaScript, Supabase Auth, Supabase Postgres and an optional Supabase Edge Function using Gemini.

## Run locally
Open `index.html` through a local static server such as VS Code Live Server.

## Configure Supabase
1. Create a Supabase project.
2. Run the complete `supabase/schema.sql` file in the SQL Editor.
3. Set `SUPABASE_URL` and the public anon/publishable key in `app.js`. Never use a service-role or secret key in browser code.
4. In **Authentication → URL Configuration**, add your GitHub Pages URL to the allowed redirect URLs.
5. Enable GitHub Pages from **Settings → Pages → Deploy from a branch → main → /(root)**.

### Optional AI helper
Deploy `supabase/functions/reusemap-ai/index.ts` as the `reusemap-ai` Edge Function and add `GEMINI_API_KEY` as a Supabase Function secret. Never place the Gemini key in frontend code. The AI helper remains unavailable until deployed and configured.

## Limitations and safety
GitHub Pages hosts only the frontend; shared accounts, listings and requests require Supabase configuration. The current listing form does not support photo uploads, built-in messaging, payments, delivery, identity verification or automatic geolocation. Preview cards are sample data, not real listings. Meet in public, inspect items before accepting, and never share passwords, OTPs or sensitive information.