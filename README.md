# GainStage control center

Daily operations app for Jake and Lee. Static site (no build step) on Vercel, data in Supabase (project GAINSTAGE).

- `index.html` – page structure
- `app.js` – all app logic; talks to Supabase with the publishable key (safe to ship; row-level security limits access to approved emails)
- `style.css` – look and feel
- `vercel.json` – security headers

Login: email link, limited to the addresses in the `allowed_users` table.
