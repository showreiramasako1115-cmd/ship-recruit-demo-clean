const fs = require("fs");
const http = require("http");
const path = require("path");

const port = Number(process.argv[2] || 3000);
const host = process.argv[3] || process.env.HOST || "127.0.0.1";
const root = path.resolve(__dirname, "..", "out");
const logPath = path.resolve(__dirname, "..", "static-server.log");

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mov": "video/quicktime",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host}`);
  const safePath = decodeURIComponent(url.pathname).replace(/^\/+/, "");
  let filePath = path.join(root, safePath);

  if (!path.extname(filePath)) {
    const htmlPath = `${filePath}.html`;
    const indexPath = path.join(filePath, "index.html");
    filePath = fs.existsSync(htmlPath) ? htmlPath : indexPath;
  }

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    const contentType = mimeTypes[path.extname(filePath)] || "application/octet-stream";
    response.writeHead(200, { "Content-Type": contentType });
    response.end(content);
  });
});

server.listen(port, host, () => {
  fs.appendFileSync(
    logPath,
    `[${new Date().toISOString()}] Static server ready on http://${host}:${port}\n`,
  );
});
