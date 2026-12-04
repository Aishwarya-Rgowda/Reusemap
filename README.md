# ReUseMap

**Give useful things a second life.** ReUseMap is a community reuse platform where people can offer usable items for free, discover local giveaways, and request items.

## Features in this starter
- Responsive public browse page with search and category/condition filters
- Sample listings for preview mode
- Email/password sign-up and login using Supabase Auth
- Authenticated item listing with optional image upload
- Item request submission
- Row Level Security policies for items, requests and image storage

## Stack
HTML, CSS, JavaScript, Supabase (Auth, Postgres, Storage), GitHub Pages.

## Important status
The website frontend is published from this repository when GitHub Pages is enabled. The live database is **not connected yet**: the Supabase URL and publishable key in `app.js` are placeholders. Until those are configured, the website shows demo listings and sign-up/listing/request actions will not persist.

## Setup
See [SETUP.md](SETUP.md). Run [supabase/schema.sql](supabase/schema.sql) in the Supabase SQL Editor. Never put a Supabase service-role key or account password in browser code or GitHub. Free service plans have usage quotas and limits.