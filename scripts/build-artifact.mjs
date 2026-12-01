// Packs the Vite build (dist/) into one self-contained HTML file for publishing
// as a claude.ai artifact, whose sandbox only allows inline scripts and styles.
// Images become data: URIs; the Google Fonts stylesheet stays a link (allowed).
// Usage: npm run build && node scripts/build-artifact.mjs  → artifact/index.html
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, extname } from "node:path";

const dist = "dist";
const assetsDir = join(dist, "assets");
const html = readFileSync(join(dist, "index.html"), "utf8");

const mime = { ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".m4a": "audio/mp4" };
const dataUris = new Map();
for (const file of readdirSync(assetsDir)) {
  const type = mime[extname(file)];
  if (type) dataUris.set(file, `data:${type};base64,${readFileSync(join(assetsDir, file)).toString("base64")}`);
}
const inlineAssets = (text) => {
  for (const [file, uri] of dataUris) {
    const name = file.replace(/[.]/g, "\\.");
    // `new URL("file.png", import.meta.url).href` → the data URI itself
    text = text.replace(new RegExp(`new URL\\(\`${name}\`,import\\.meta\\.url\\)\\.href`, "g"), JSON.stringify(uri));
    text = text.replace(new RegExp(`new URL\\(\`${name}\`,import\\.meta\\.url\\)`, "g"), `new URL(${JSON.stringify(uri)})`);
    text = text.replace(new RegExp(`(?:\\.?/)?assets/${name}`, "g"), uri);
  }
  return text;
};

const scriptSrc = html.match(/<script type="module"[^>]*src="\.?\/?(assets\/[^"]+\.js)"/)[1];
const cssHref = html.match(/<link rel="stylesheet"[^>]*href="\.?\/?(assets\/[^"]+\.css)"/)[1];
const js = inlineAssets(readFileSync(join(dist, scriptSrc), "utf8")).replace(/<\/script/gi, "<\\/script");
const css = inlineAssets(readFileSync(join(dist, cssHref), "utf8"));

const head = html.match(/<head>([\s\S]*?)<\/head>/)[1]
  .replace(/<meta charset[^>]*>\s*/, "")
  .replace(/<meta name="viewport"[^>]*>\s*/, "")
  .replace(/<script type="module"[^>]*><\/script>\s*/, "")
  .replace(/<link rel="stylesheet" crossorigin[^>]*>\s*/, "");

const page = `${head.trim()}
<style>${css}</style>
<div id="root"></div>
<script type="module">${js}</script>
`;

mkdirSync("artifact", { recursive: true });
writeFileSync("artifact/index.html", page);
console.log(`artifact/index.html: ${(page.length / 1024).toFixed(0)} KB`);
