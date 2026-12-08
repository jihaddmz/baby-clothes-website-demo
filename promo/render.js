// usage: node promo/render.js <capture-dir with mac/ and phone/> <out-dir> [first last]
// then: ffmpeg -framerate 30 -i <out-dir>/%05d.jpg -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart promo/little-cloud-pitch.mp4
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [, , cap, out, a = 0, b = 1019] = process.argv;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const mac = JSON.parse(fs.readFileSync(path.join(cap, 'mac/meta.json'))), phone = JSON.parse(fs.readFileSync(path.join(cap, 'phone/meta.json')));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('file://' + path.resolve(__dirname, 'stage.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(c => setup(c), { macDir: 'file://' + path.resolve(cap, 'mac'), phoneDir: 'file://' + path.resolve(cap, 'phone'), frames: mac.frames, macTaps: mac.taps, phoneTaps: phone.taps, order: phone.order });
  for (let f = +a; f <= +b; f++) {
    await page.evaluate(f => draw(f), f);
    await page.screenshot({ path: path.join(out, String(f).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 93 });
  }
  await browser.close();
})();
