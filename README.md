# JODA Kolhapuri review pages

QR-code review pages for **JODA Kolhapuri by Prasad Shoes**, one per store, because each store has its own Google listing:

| Store | Page | Settings file | Google Place ID |
|---|---|---|---|
| Bajirao Road, Shukrawar Peth (main) | `/` | `businesses/joda-bajirao-road.json` | `ChIJkRrfWWTBwjsRIzIasaCESTQ` |
| Pimpri-Chinchwad | `/?b=joda-pimpri` | `businesses/joda-pimpri.json` | `ChIJiyOvWtO5wjsR-7Hf2__WeGU` |

Print a standee per store from `/qr.html` (Bajirao Road) and `/qr.html?b=joda-pimpri` (Pimpri).

A customer scans the standee, taps a star rating, taps what they liked (or didn't), and gets a short draft written from **their own choices**. They edit it, tap **Copy & open Google**, and paste it into that store's Google review box.

- Works with **no backend and no API key**. Drafts are built in the browser from templates.
- Optional **AI drafting** with Claude when you set `ANTHROPIC_API_KEY`. The AI may only rephrase what the customer picked.
- **English, Hinglish, and Hindi.** Hindi (Devanagari) appears only when AI is on.
- Labelled buttons for Save contact, WhatsApp, Call, Google page, Instagram and Website, plus the address, an embedded map and story sections.
- Ratings of 3 stars or less also show **Message the owner** on WhatsApp, next to the Google button rather than instead of it.

## Project layout

```
index.html              review page (markup and themes)
assets/app.js           page logic: rating, chips, drafting, copy and open Google, vCard
assets/composer.js      template drafts (no AI), also the fallback when AI fails
assets/vendor/qrcode.js QR generator (MIT, Kazuhiko Arase), served locally
api/draft.js            Vercel function: optional Claude drafting with input validation
functions/api/draft.js  the same function for Cloudflare Pages
lib/review-prompt.js    shared drafting logic used by both
businesses/<slug>.json  one file per shop: name, theme, chips, contact, Google place ID
logos/                  shop logo (joda-kolhapuri.png)
qr.html                 printable A5 standee with the QR code
config.js               default business for this deployment
scripts/                local dev server, config checker, new-business generator
```

## Add a client

```bash
npm install
npm run new -- sharma-sweets "Sharma Sweets" ivory     # creates businesses/sharma-sweets.json
# edit the file: tagline, logo, contact, categories and chips, googlePlaceId
npm run check                                            # validates every config
npm run dev                                              # http://localhost:3000/?b=sharma-sweets
```

**Finding the Google Place ID:** search for the business in Google's *Place ID Finder* (developers.google.com/maps/documentation/places/web-service/place-id) and copy the `ChIJ...` value into `googlePlaceId`. Alternatively, put the "Ask for reviews" link from the owner's Google Business Profile into `reviewUrl`.

**Only have a Google search, "searchviewer" or Maps link?** Run:

```bash
npm run placeid -- "<the google link>"
```

It finds the shop's listing id hidden in the link (e.g. `0x3bda596666aaebc5:0x8595eaba852b6238`), converts it to the Place ID (`ChIJ...`), and prints the direct review link `https://search.google.com/local/writereview?placeid=...`. Put the Place ID in `googlePlaceId`. Then open the review link on a phone once and check the shop's name at the top.

**Chips** are short phrases the customer can tap, under 40 characters and without commas. Write them so customers can say both good and bad things (`good` and `bad` lists). Category chips appear when that category is selected. `general` chips always appear.

**Map and story sections (optional):**
```json
"map": { "query": "Shop Name, Area, City", "zoom": 15 },
"sections": [
  { "eyebrow": "About us", "title": "Short headline", "paragraphs": ["First paragraph.", "Second paragraph."] }
]
```
The map is a keyless Google Maps embed with an "Open in Maps" button. Sections appear as cards under it. Only write things the shop has confirmed.

Themes: `ivory`, `noir`, `steel`, `leather` (JODA uses `leather`). Set `"showName": false` when the logo already shows the name.

Optional colour overrides: `"colors": { "accent": "#...", "accent2": "#...", "bg": "#...", "bg2": "#...", "ink": "#..." }`.

## Deploy on Vercel

1. Push this repo to GitHub and import it in Vercel. No build command or framework preset is needed.
2. For one deployment per client, set `window.DEFAULT_BUSINESS` in `config.js`. For one shared deployment, give each client `https://<your-app>.vercel.app/?b=<slug>`.
3. Optional AI drafting: in **Settings → Environment Variables**, add `ANTHROPIC_API_KEY`. `CLAUDE_MODEL` is optional and defaults to `claude-opus-5-5`. `claude-haiku-5-5` costs a small fraction as much and is plenty for 25–70-word drafts.
4. Open `/qr.html?b=<slug>` and print the standee on A5.

## Or deploy on Cloudflare Pages

The same repo runs on Cloudflare Pages too. Its free plan allows commercial use and has no bandwidth cap.

1. dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git** → pick this repo.
2. Build settings:
   - Framework preset: **None**
   - Build command: `npm run build:cf`
   - Build output directory: `dist`
3. **Save and Deploy.** You get `<project>.pages.dev`.
4. Optional AI drafting: **Settings → Variables and Secrets** → add `ANTHROPIC_API_KEY` (as a Secret) and optionally `CLAUDE_MODEL`, then redeploy.

`functions/api/draft.js` is the Cloudflare version of `api/draft.js`. Both use the shared logic in `lib/review-prompt.js`. To test locally the way Cloudflare runs it: `npm run build:cf && npx wrangler pages dev dist`.

### AI drafting details

`POST /api/draft` takes `{ slug, rating, category, good[], bad[], note, lang, variant }`.

- Rating, category, and chips are validated against `businesses/<slug>.json`. Unknown chips are dropped, so the endpoint can't be used to generate arbitrary text.
- The customer's note is capped at 400 characters and passed to the model as data, not as instructions.
- Effort is `low`. Server-side refusal fallback is on for the models that support it.
- A best-effort rate limit of 12 requests per minute per IP. For more protection, add a Vercel Firewall rule.
- Any failure (no key, rate limit, or an API error) falls back to the template composer, so the customer always gets a draft.
