# Mystery Claw Machine ✨

A cute, mobile-first pastel kawaii claw machine browser game built as a pure static site (`index.html`, `style.css`, `script.js`) — zero build step, zero backend, and zero external image or audio dependencies.

## Files
- `index.html` — Entry point and modals (capsule reveal, virtual kiss refill, final pick confirmation, claim ticket)
- `style.css` — Pastel kawaii arcade cabinet, glass stickers, responsive mobile-first layout, and claim ticket styling
- `script.js` — Smooth claw glide, generous magnet-snap grab logic, Web Audio API sound effects, floating kisses, confetti, and clipboard copy

## Run Locally
Double-click `index.html` to open it directly in your browser, or run any static file server:

```bash
python -m http.server 8000
```

Then open `http://127.0.0.1:8000`.

## Deploy Free on Render (Static Site)
1. Upload the root files (`index.html`, `style.css`, `script.js`, `README.md`) to a GitHub repository.
2. Go to [render.com](https://render.com) and click **New + → Static Site**.
3. Connect your GitHub repository and use these exact settings:
   - **Branch:** `main`
   - **Root Directory:** *(leave blank)*
   - **Build Command:** *(leave blank)*
   - **Publish Directory:** `.`
4. Click **Create Static Site**. Render will publish your live `https://<your-site>.onrender.com` URL in seconds!
