import sharp from "sharp";

const width = 1200;
const height = 630;
const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#081327" stop-opacity=".86"/><stop offset=".54" stop-color="#081327" stop-opacity=".48"/><stop offset="1" stop-color="#081327" stop-opacity=".06"/></linearGradient>
    <linearGradient id="pill" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#e5c77f"/><stop offset="1" stop-color="#f4dda7"/></linearGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="20"/></filter>
  </defs>
  <rect width="1200" height="630" fill="url(#shade)"/>
  <ellipse cx="310" cy="355" rx="340" ry="310" fill="#071426" opacity=".22" filter="url(#soft)"/>
  <g font-family="Tahoma, Noto Sans Thai, sans-serif">
    <circle cx="103" cy="104" r="25" fill="#f0d28f" fill-opacity=".12" stroke="#f0d28f" stroke-opacity=".58"/>
    <path d="M91 99h24v17H91z M91 99l12 10 12-10" fill="none" stroke="#f6d994" stroke-width="2" stroke-linejoin="round"/>
    <text x="145" y="112" fill="#f6dfad" font-size="22" font-weight="700" letter-spacing="3">ส่งความสุข 2027</text>
    <text x="78" y="225" fill="#e7c77f" font-size="16" font-weight="600" letter-spacing="3">A LITTLE MAGIC FOR SOMEONE SPECIAL</text>
    <text x="75" y="330" fill="#fff8ec" font-family="Georgia, serif" font-size="62" font-weight="500" letter-spacing="1">Happy New Year</text>
    <text x="75" y="426" fill="#f0d28f" font-family="Georgia, serif" font-size="88" font-weight="500">2027</text>
    <path d="M79 461h335" stroke="#f0d28f" stroke-opacity=".58"/>
    <text x="80" y="510" fill="#ede0c8" font-size="23">A personal greeting, made to share</text>
    <rect x="78" y="535" width="248" height="54" rx="27" fill="url(#pill)"/>
    <text x="202" y="571" text-anchor="middle" fill="#17243b" font-size="16" font-weight="700" letter-spacing=".5">A CARD TO SHARE</text>
  </g>
</svg>`);

await sharp("public/new-year-fireworks.png")
  .resize(width, height, { fit: "cover", position: "centre" })
  .composite([{ input: overlay }])
  .png({ compressionLevel: 9 })
  .toFile("public/og-new-year-2027.png");
