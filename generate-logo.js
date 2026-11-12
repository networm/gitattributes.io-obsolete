// Generates gitattributes-logo-horizontal.png from SVG
const puppeteer = require('puppeteer');
const path = require('path');

const PUBLIC_DIR = path.join(__dirname, 'Public', 'img');
// Base viewport is 370x50; deviceScaleFactor controls output resolution
const SIZES = [
  { name: 'gitattributes-logo-horizontal.png', scale: 1 },
  { name: 'gitattributes-logo-horizontal@2x.png', scale: 2 },
];
const BASE_W = 370, BASE_H = 50;

// Chevron mark from gitattributes-logo-square.svg (viewBox 0 43 26 26); the square
// logo's "gi" letters are left out since the wordmark already spells them
const markPath = 'M20.65 50.649l5.35 5.35L13 69l-3.25-3.25v-4.202l10.9-10.9zM6.5 49.499V62.5L0 56l6.5-6.5zm11.851-1.148l-8.6 8.6V46.25L13 43l5.35 5.35z';

async function generate() {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  // CSS is always the same (370x50 viewport); deviceScaleFactor controls output px
  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    background: transparent;
    width: ${BASE_W}px;
    height: ${BASE_H}px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .logo {
    display: flex;
    align-items: center;
    height: 36px;
  }
  .logo-icon {
    width: 18px;
    height: 18px;
    margin-top: 6px; /* sit on the x-height rather than the full line box */
    margin-right: 8px; /* not flex gap: puppeteer 2 bundles Chromium 80, which lacks it */
    flex-shrink: 0;
  }
  .logo-text {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif;
    font-weight: 700;
    font-size: 30px;
    color: #204ECF;
    letter-spacing: -0.4px;
    white-space: nowrap;
    line-height: 1;
  }
  .logo-dot {
    color: #569CD6;
  }
</style>
</head>
<body>
  <div class="logo">
    <svg class="logo-icon" viewBox="0 43 26 26" xmlns="http://www.w3.org/2000/svg">
      <path fill="#204ECF" d="${markPath}"/>
    </svg>
    <span class="logo-text">gitattributes<span class="logo-dot">.</span>io</span>
  </div>
</body>
</html>`;

  for (const size of SIZES) {
    // Same viewport, different deviceScaleFactor for 1x vs 2x output
    await page.setViewport({
      width: BASE_W,
      height: BASE_H,
      deviceScaleFactor: size.scale,
    });

    await page.setContent(html, { waitUntil: 'networkidle0' });

    const outputPath = path.join(PUBLIC_DIR, size.name);
    await page.screenshot({
      path: outputPath,
      omitBackground: true,
    });

    const expectedW = BASE_W * size.scale;
    const expectedH = BASE_H * size.scale;
    console.log(`Generated ${outputPath} (${expectedW}x${expectedH})`);
  }

  await browser.close();
  console.log('Done!');
}

generate().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
