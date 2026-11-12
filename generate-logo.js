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

// SVG icon extracted from gitattributes-logo-square.svg
const iconPath = 'M79.17 15c-5.031 2.993-10.377 5.592-19.653 5.356-10.927 0-18.63 5.828-18.63 15.279 0 5.434 2.122 9.136 7.39 11.971-2.988 1.89-4.639 4.883-4.639 7.955 0 4.41 3.773 8.27 12.892 8.27h6.603c4.167 0 6.053 1.732 6.053 4.174 0 2.756-1.808 4.804-9.669 4.804-7.94 0-9.512-1.654-9.512-5.277H39C39 75.802 43.166 81 59.203 81c14.779 0 22.325-5.277 22.325-13.862 0-7.01-6.21-12.128-15.879-12.128h-6.918c-4.009 0-4.56-1.26-4.56-2.52 0-.946.473-1.891 1.337-2.364 1.494.316 3.066.473 4.874.473 10.77 0 17.687-5.907 17.687-14.019 0-5.434-2.83-8.506-8.096-10.79 5.266 0 9.118-.473 12.027-1.654L79.17 15zM59.832 28.468c4.166 0 6.367 2.205 6.367 6.852 0 4.804-2.28 7.324-6.367 7.324-3.852 0-6.368-2.599-6.368-7.167 0-4.331 2.437-7.01 6.368-7.01zM107.79 0c-4.335 0-7.41 3.085-7.41 7.04 0 4.035 3.075 7.042 7.41 7.042 4.336 0 7.332-3.007 7.332-7.041 0-3.956-2.996-7.041-7.331-7.041zm7.49 21.993H91.393v8.543h11.43v24.92H91V64h35v-8.544h-10.72V21.993zM20.65 50.649l5.35 5.35L13 69l-3.25-3.25v-4.202l10.9-10.9zM6.5 49.499V62.5L0 56l6.5-6.5zm11.851-1.148l-8.6 8.6V46.25L13 43l5.35 5.35z';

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
    gap: 8px;
    height: 36px;
  }
  .logo-icon {
    width: 44px;
    height: 36px;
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
    <svg class="logo-icon" viewBox="0 0 126 81" xmlns="http://www.w3.org/2000/svg">
      <g fill="#204ECF">${iconPath}</g>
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
