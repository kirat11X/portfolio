// Renders the 1200x630 Open Graph / Twitter social preview image (public/og-image.png)
// using the portfolio's local fonts, favicon monogram, colours, and portrait.
import fs from 'node:fs';
import { chromium } from '@playwright/test';

const b64 = (filePath) => fs.readFileSync(filePath).toString('base64');

const fontDisplay = b64('node_modules/@fontsource/unbounded/files/unbounded-latin-600-normal.woff2');
const fontDisplayBold = b64('node_modules/@fontsource/unbounded/files/unbounded-latin-700-normal.woff2');
const fontSans = b64('node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2');
const fontSansMed = b64('node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2');
const fontMono = b64('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2');
const portrait = b64('public/about/kritansh-portrait-framed.jpg');
const favicon = fs.readFileSync('public/favicon.svg', 'utf8');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family: "Unbounded"; font-weight: 600; src: url(data:font/woff2;base64,${fontDisplay}) format("woff2"); }
  @font-face { font-family: "Unbounded"; font-weight: 700; src: url(data:font/woff2;base64,${fontDisplayBold}) format("woff2"); }
  @font-face { font-family: "Inter"; font-weight: 400; src: url(data:font/woff2;base64,${fontSans}) format("woff2"); }
  @font-face { font-family: "Inter"; font-weight: 500; src: url(data:font/woff2;base64,${fontSansMed}) format("woff2"); }
  @font-face { font-family: "JetBrains Mono"; font-weight: 400; src: url(data:font/woff2;base64,${fontMono}) format("woff2"); }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; background: #07080e; color: #f2f4f8; font-family: "Inter", sans-serif; }
  .card {
    position: relative;
    width: 1200px;
    height: 630px;
    padding: 58px 66px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 52px;
    background:
      radial-gradient(680px 440px at 14% 8%, rgba(62, 224, 255, 0.16), transparent 68%),
      radial-gradient(640px 460px at 88% 92%, rgba(180, 140, 255, 0.18), transparent 68%),
      radial-gradient(520px 300px at 78% 12%, rgba(62, 224, 255, 0.08), transparent 65%),
      #07080e;
  }
  .grid {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px);
    background-size: 28px 28px;
    opacity: 0.5;
  }
  .border-frame {
    position: absolute;
    inset: 22px;
    border-radius: 28px;
    border: 1px solid rgba(255, 255, 255, 0.09);
    pointer-events: none;
  }
  .accent-line {
    position: absolute;
    top: 22px;
    left: 66px;
    right: 66px;
    height: 2px;
    background: linear-gradient(90deg, rgba(62,224,255,0.85), rgba(180,140,255,0.75) 55%, transparent);
    opacity: 0.65;
  }
  .left { position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: space-between; height: 470px; }
  .brand { display: flex; align-items: center; gap: 16px; }
  .logo { width: 44px; height: 44px; display: block; flex-shrink: 0; }
  .domain {
    font-family: "JetBrains Mono", monospace;
    font-size: 16px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #3ee0ff;
    padding: 8px 16px;
    border-radius: 999px;
    border: 1px solid rgba(62, 224, 255, 0.28);
    background: rgba(62, 224, 255, 0.06);
  }
  h1 {
    font-family: "Unbounded", sans-serif;
    font-weight: 700;
    font-size: 62px;
    line-height: 1.06;
    letter-spacing: -0.035em;
    color: #f4f6fa;
    margin-bottom: 18px;
  }
  .role {
    font-size: 24px;
    font-weight: 500;
    line-height: 1.35;
    color: #c2c9d6;
    max-width: 620px;
  }
  .role .eng { color: #3ee0ff; }
  .role .cre { color: #b48cff; }
  .chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 26px; }
  .chip {
    font-family: "JetBrains Mono", monospace;
    font-size: 13.5px;
    letter-spacing: 0.06em;
    color: #d6dce6;
    padding: 8px 15px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.04);
  }
  .footer {
    font-family: "JetBrains Mono", monospace;
    font-size: 14px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #8f98ab;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: #3ee0ff; }
  .right {
    position: relative;
    z-index: 2;
    width: 318px;
    height: 430px;
    flex-shrink: 0;
    border-radius: 26px;
    padding: 8px;
    background: linear-gradient(155deg, rgba(62,224,255,0.42), rgba(255,255,255,0.08) 45%, rgba(180,140,255,0.42));
    box-shadow: 0 30px 70px rgba(0, 0, 0, 0.6);
  }
  .portrait-inner {
    width: 100%;
    height: 100%;
    border-radius: 20px;
    overflow: hidden;
    background: #0d1018;
    position: relative;
  }
  .portrait-inner img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 14%;
  }
  .portrait-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(7,8,14,0.42), transparent 42%);
  }
</style>
</head>
<body>
  <div class="card">
    <div class="grid"></div>
    <div class="border-frame"></div>
    <div class="accent-line"></div>
    <div class="left">
      <div class="brand">
        <div class="logo">${favicon}</div>
        <span class="domain">kritansh.in</span>
      </div>
      <div>
        <h1>Kritansh<br/>Uppal</h1>
        <p class="role">
          <span class="eng">Software &amp; ML Engineering</span> &amp; <span class="cre">Creative Portfolio</span>
        </p>
        <div class="chips">
          <span class="chip">Computer Vision</span>
          <span class="chip">Machine Learning</span>
          <span class="chip">Full-Stack</span>
          <span class="chip">Visual Craft</span>
        </div>
      </div>
      <div class="footer">
        <span class="dot"></span>
        <span>PEC Chandigarh &middot; Interactive 3D &amp; Classic Overview</span>
      </div>
    </div>
    <div class="right">
      <div class="portrait-inner">
        <img src="data:image/jpeg;base64,${portrait}" alt="Kritansh Uppal" />
        <div class="portrait-scrim"></div>
      </div>
    </div>
  </div>
</body>
</html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/og-image.png', type: 'png' });
} finally {
  await browser.close();
}

const bytes = fs.statSync('public/og-image.png').size;
console.log(`Generated public/og-image.png (${bytes} bytes)`);
