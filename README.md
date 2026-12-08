# Little Cloud — baby clothes demo

Single-page shop for organic baby clothes: a hero video (baby clothes float in on soap bubbles, the bubbles pop and the pieces come together into one outfit), with a scroll-driven version of it kept as an option, products by age, a bag, and ordering on WhatsApp.

Open `index.html` through any static server (e.g. `python3 -m http.server`) or host it on Netlify / GitHub Pages. No build step.

- **Hero, two versions:** set `HERO_DEFAULT` near the top of the script, or add `?hero=video` / `?hero=scroll` to the address to compare them.
  - `video` (default): `assets/hero.mp4` plays once, muted, when the page opens and rests on the finished outfit (like the headset demo). With reduced motion, or if the browser refuses autoplay, the last frame shows as a still picture.
  - `scroll`: 190 frames from the same video in `assets/frames/`, drawn on a canvas as you scroll. If the frames can't load (for example when `index.html` is opened as a file), the last frame shows as a still image.
  - To use a new video, see [FLOW_PROMPTS.md](FLOW_PROMPTS.md), and re-encode it for the video hero with `ffmpeg -i story.mp4 -an -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart assets/hero.mp4`.
- **Bag:** kept in the visitor's browser. **Order on WhatsApp** opens a chat with `+961 81 909 560` and the order already written, with prices taken from the current product list. Change the number in `WHATSAPP` near the top of the script.
- **Self-check:** open `index.html#selftest` and look for `selftest ok` in the browser console.

## Managing products with a Google Sheet

1. Create a Google Sheet with this first row (column order doesn't matter):

   | id | name | age | price | sizes | colours | image_url | badge | in_stock | featured |
   |---|---|---|---|---|---|---|---|---|---|
   | cloud-romper | Cloud Ribbed Romper | newborn | 29 | 0-3m, 3-6m | Oat, Grey | https://… | New | yes | yes |

   - `id`: short unique name, no spaces. Keep `welcome-set` for the gift box (the Gift sets section adds it to the bag).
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

Products, prices, address and reviews are sample content. Product photos are from Unsplash.
