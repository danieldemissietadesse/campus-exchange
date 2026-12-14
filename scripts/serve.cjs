// Serve the exact static artifact, including any configured subdirectory.
const { createServer } = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const base = process.env.EXCHANGE_BASE_PATH || "";
const root = path.resolve(__dirname, "../out");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
};
createServer((req, res) => {
  let url;
  try {
    url = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    return res.writeHead(400).end();
  }
  if (url === base) return res.writeHead(301, { Location: base + "/" }).end();
  if (!url.startsWith(base + "/")) return res.writeHead(404).end();
  const file = path.resolve(
    root,
    url.slice(base.length + 1) + (url.endsWith("/") ? "index.html" : ""),
  );
  if (
    !file.startsWith(root + path.sep) ||
    !fs.statSync(file, { throwIfNoEntry: false })?.isFile()
  )
    return res.writeHead(404).end();
  res.writeHead(200, {
    "Content-Type": types[path.extname(file)] || "application/octet-stream",
  });
  fs.createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT || 3000), "127.0.0.1");
