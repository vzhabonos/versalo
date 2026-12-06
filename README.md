# Versalo

A static landing page for a fictional Shopify translation product. The signup validates in the browser and queues a `generate_lead` event in `window.dataLayer`. It stores no contact details.

Open `dist/index.html` in a browser or run `python3 -m http.server 8000 --directory dist` and visit `http://localhost:8000`.

Run the signup logic check with `node --test tests/signup.test.cjs`.

Deploy from the repository root with `npx wrangler deploy` so Cloudflare loads the Worker as well as `dist/`. The Worker writes absolute canonical and Open Graph image URLs into the HTML using the requested domain. Use `npx wrangler dev` to test that behavior locally.
