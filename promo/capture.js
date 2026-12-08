// Records the live site frame by frame on a virtual clock, so the hero film, CSS animations,
// scrolling and taps come out smooth and exactly timed (a real-time screen capture would stutter).
// usage: node promo/capture.js mac|phone <site-url> <out-dir> <hero-frames-dir>
// hero frames: ffmpeg -i assets/hero.mp4 -q:v 2 -start_number 0 <dir>/%03d.jpg
// (headless Chromium leaves a seeked <video> blank in screenshots, so the film is shown as these frames instead)
const { chromium, devices } = require('playwright');
const fs = require('fs');
const [, , which, url, out, heroDir] = process.argv;
const heroCount = fs.readdirSync(heroDir).filter(f => f.endsWith('.jpg')).length;
const FPS = 30, DUR = +process.env.DUR || 26; // seconds of device footage
const phone = which === 'phone';

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  // Screen sizes match the frames in stage.html: the MacBook screen minus its browser bar, the iPhone screen minus its status bar.
  const ctx = await b.newContext(phone
    ? { viewport: { width: 390, height: 797 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices['iPhone 14'].userAgent }
    : { viewport: { width: 1440, height: 864 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    // timers on the virtual clock, so the "added to bag" toast stays up as long as it would for a visitor
    let now = 0, id = 0; const q = new Map(), realST = window.setTimeout;
    window.setTimeout = (fn, ms = 0, ...args) => { if (typeof fn !== 'function') return realST(fn, ms); q.set(++id, { fn, at: now + ms, args }); return id };
    window.clearTimeout = k => q.delete(k);
    window.__tick = (ms, reset) => {
      for (const a of document.getAnimations()) {
        if (reset || !a.__seen) { a.__seen = true; a.pause(); if (reset) a.currentTime = 0 }
        else a.currentTime = (a.currentTime || 0) + ms;
      }
      now += ms;
      for (const [k, t] of [...q]) if (t.at <= now) { q.delete(k); t.fn(...t.args) }
    };
    window.open = () => null; // the WhatsApp button is only shown being tapped
    addEventListener('DOMContentLoaded', () => {
      const st = document.createElement('style'); st.textContent = 'html{scroll-behavior:auto!important}'; document.head.append(st);
    });
  });
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  // load every product photo now (they are lazy) so none pops in on camera
  await p.evaluate(async () => {
    document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager');
    await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r })));
  });
  await p.route('**/__hero/*', r => r.fulfill({ path: `${heroDir}/${r.request().url().split('/').pop()}`, contentType: 'image/jpeg' }));
  // an <img> laid out exactly like the video takes its place
  await p.evaluate(async () => {
    const v = document.querySelector('#vid'), cs = getComputedStyle(v), img = new Image();
    for (const k of ['position', 'top', 'left', 'right', 'bottom', 'width', 'height', 'objectFit', 'aspectRatio', 'maskImage', 'webkitMaskImage']) img.style[k] = cs[k];
    img.style.display = 'block'; img.id = 'heroFrame';
    v.pause(); v.removeAttribute('src'); v.load(); v.after(img); v.style.display = 'none';
    img.src = '/__hero/000.jpg'; await img.decode(); scrollTo(0, 0);
  });
  await p.evaluate(() => __tick(0, true)); // headline rise and the rest start from zero

  const top = sel => p.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  let plan;
  if (phone) {
    const shop = await top('#shop'), romper = await top('.card[data-id=cloud-romper]'), bunny = await top('.card[data-id=bunny-overalls]');
    plan = {
      scroll: [[9.5, 12, 0, shop - 70], [12.5, 15, shop - 70, romper - 110], [16.2, 17.2, romper - 110, bunny - 110]],
      taps: [[15.6, '.card[data-id=cloud-romper] .btn'], [17.7, '.card[data-id=bunny-overalls] .btn'], [19, '#bagBtn'], [20.6, '.qty button[data-d="1"]'], [22.6, '#waBtn']],
    };
  } else {
    const shop = await top('#shop'), prod = await top('#products'), soft = await top('section[style*="--oat"]'), sizes = await top('#sizes');
    plan = {
      scroll: [[9.5, 12, 0, shop - 90], [12.5, 14, shop - 90, prod - 90], [17, 19.5, prod - 90, prod + 560], [20, 22.2, prod + 560, soft - 40], [22.7, 25, soft - 40, sizes - 40]],
      taps: [[14.6, '.chip[data-filter=newborn]'], [16.2, '.chip[data-filter=all]']],
    };
  }
  const scrollAt = T => {
    let y = 0;
    for (const [t0, t1, y0, y1] of plan.scroll) { if (T >= t1) y = y1; else if (T >= t0) return y0 + (y1 - y0) * ease((T - t0) / (t1 - t0)); }
    return y;
  };
  const taps = [];
  let lastVideo = -1;
  for (let f = 0; f < FPS * DUR; f++) {
    const T = f / FPS;
    for (const tap of plan.taps) if (!tap.done && T >= tap[0]) {
      tap.done = true;
      const box = await p.locator(tap[1]).first().boundingBox();
      taps.push({ T, x: box.x + box.width / 2, y: box.y + box.height / 2 });
      if (phone) await p.locator(tap[1]).first().tap(); else await p.locator(tap[1]).first().click();
    }
    await p.evaluate(y => scrollTo(0, y), Math.round(scrollAt(T)));
    const hf = Math.min(Math.floor(T * 24), heroCount - 1); // the film is 24 fps and plays once
    if (hf !== lastVideo) {
      lastVideo = hf;
      await p.evaluate(async src => { const i = document.querySelector('#heroFrame'); i.src = src; await i.decode() }, `/__hero/${String(hf).padStart(3, '0')}.jpg`);
    }
    if (f) await p.evaluate(ms => __tick(ms), 1000 / FPS);
    await p.screenshot({ path: `${out}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  // the order message the WhatsApp button would send, shown beside the phone in the film
  const order = phone ? await p.evaluate(() => orderSummary(bag, byId).text) : '';
  fs.writeFileSync(`${out}/meta.json`, JSON.stringify({ fps: FPS, frames: FPS * DUR, taps, order }));
  await b.close();
})();
