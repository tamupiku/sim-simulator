import { createServer } from "node:http";
import { readdirSync, createReadStream } from "node:fs";
import { extname, join, relative } from "node:path";

const files = new Map(
  readdirSync("out", { recursive: true, withFileTypes: true })
    .filter((file) => file.isFile())
    .map((file) => {
      const path = join(file.parentPath, file.name);
      return ["/" + relative("out", path).replaceAll("\\", "/"), path];
    }),
);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".xml": "application/xml",
  ".txt": "text/plain",
};
createServer((req, res) => {
  const path = req.url.split("?")[0];
  const file = files.get(path === "/" ? "/index.html" : path);
  if (!file) return res.writeHead(404).end();
  res.setHeader(
    "Content-Type",
    types[extname(file)] ?? "application/octet-stream",
  );
  createReadStream(file).pipe(res);
}).listen(3127, "127.0.0.1");
