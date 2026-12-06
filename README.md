# Versalo

A static landing page for a fictional Shopify translation product. The signup validates in the browser and queues a `generate_lead` event in `window.dataLayer`. It stores no contact details.

Open `dist/index.html` in a browser or run `python3 -m http.server 8000 --directory dist` and visit `http://localhost:8000`.

Run the signup logic check with `node --test tests/signup.test.cjs`.

Deploy `dist/` as the site root. When changing hosts, update the canonical URL and the absolute `og:image` URL in `dist/index.html` to use the new production origin.
