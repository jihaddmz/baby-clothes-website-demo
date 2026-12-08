# Little Cloud — baby clothes demo

Single-page shop for organic baby clothes: a hero video (baby clothes float in on soap bubbles, the bubbles pop and the pieces come together into one outfit), products by age, a bag, and ordering on WhatsApp.

Open `index.html` through any static server (e.g. `python3 -m http.server`) or host it on Netlify / GitHub Pages. No build step.

- **Hero video:** `assets/hero.mp4` plays once, muted, when the page opens and rests on the finished outfit (like the headset demo). `assets/hero-poster.webp` shows until it starts; with reduced motion, or if the browser refuses autoplay, `assets/hero-end.webp` (its last frame) shows instead. To use a new video, see [FLOW_PROMPTS.md](FLOW_PROMPTS.md).
- **Bag:** kept in the visitor's browser. **Order on WhatsApp** opens a chat with `+961 81 909 560` and the order already written, with prices taken from the current product list. Change the number in `WHATSAPP` near the top of the script.
- **Self-check:** open `index.html#selftest` and look for `selftest ok` in the browser console.

## Managing products with a Google Sheet

1. Create a Google Sheet with this first row (column order doesn't matter):

   | id | name | age | price | sizes | colours | image_url | badge | in_stock | featured |
   |---|---|---|---|---|---|---|---|---|---|
   | cloud-romper | Cloud Ribbed Romper | newborn | 29 | 0-3m, 3-6m | Oat, Grey | https://… | New | yes | yes |

   - `id`: short unique name, no spaces.
   - `age`: `newborn`, `baby` or `toddler` (drives the filters).
   - `price`: in USD, e.g. `29` or `24.50`.
   - `sizes`, `colours`: separated by commas.
   - `image_url`: any `https://` image link. Google Drive links work if the file is shared as "Anyone with the link".
   - `badge`: optional, e.g. `New`, `Sale`.
   - `in_stock`: `no` shows the product as sold out; anything else is in stock.
   - `featured`: `yes` puts it first.

   Rows without an id, name or valid price are skipped. The sample rows are in `index.html` inside `<script type="text/csv" id="sample-products">`: copy them into the sheet to start.
2. In the sheet: **File → Share → Publish to web → (the sheet) → Comma-separated values (.csv) → Publish**, and copy the link.
3. Paste the link into `SHEET_CSV_URL` near the top of the script in `index.html`.

Edits to the sheet show on the site within about 5 minutes (Google caches published sheets). If the sheet can't be reached, the site shows the sample products. The published sheet is public, so put nothing private in it.

## Seeing who visits (Google Sheet log)

Each visit, and the actions below, adds a row to a Google Sheet. No outside analytics service is used.

1. Create a new Google Sheet, then open **Extensions → Apps Script**.
2. Replace the code there with the contents of `visit-log.gs` and save.
3. **Deploy → New deployment → type: Web app**. Set *Execute as*: **Me** and *Who has access*: **Anyone**. Click **Deploy**, allow access, and copy the **Web app URL** (it ends in `/exec`).
4. Paste that URL into `LOG_URL` near the top of the script in `index.html`.

Rows appear in a tab called **Visits**, with these columns:

| column | what it holds |
|---|---|
| time | when it happened (Google's clock) |
| event | `visit`, `filter`, `add to bag`, `open bag` or `order on WhatsApp` |
| detail | the age filter, the product with size and colour, or the order's item count and total |
| visitor | a random id kept in that browser, so you can tell repeat visits from new people |
| ref | the `?ref=` from the link, e.g. `yoursite.com/?ref=rami` shows `rami` |
| referrer | the page they came from, when the browser shares it (often empty for apps like WhatsApp and Instagram) |
| device, os, browser, screen | e.g. `phone`, `iPhone`, `Safari`, `390x844` |
| language, timezone | e.g. `en-US`, `Asia/Beirut`: a rough idea of where they are |

It doesn't record names, contacts, exact location or IP addresses. You only learn who someone is when their WhatsApp order arrives. If you edit `visit-log.gs` later, use **Deploy → Manage deployments → Edit → New version**, so the same link keeps working.

Products, prices, address and reviews are sample content. Product photos are from Unsplash.
