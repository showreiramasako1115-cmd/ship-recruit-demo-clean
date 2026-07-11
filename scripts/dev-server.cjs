const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const port = process.argv[2] || "3000";
const root = path.resolve(__dirname, "..");
const logPath = path.join(root, "dev-server.log");
const nextCli = path.join(root, "node_modules", "next", "dist", "bin", "next");

fs.mkdirSync(path.dirname(logPath), { recursive: true });

const write = (message) => {
  fs.appendFileSync(logPath, `[${new Date().toISOString()}] ${message}\n`);
};

write(`Starting Next.js dev server on http://127.0.0.1:${port}`);

const child = spawn(
  process.execPath,
  [nextCli, "dev", "--hostname", "127.0.0.1", "--port", port],
  {
    cwd: root,
    env: process.env,
    stdio: ["ignore", "pipe", "pipe"],
  },
);

child.stderr.on("data", (chunk) => fs.appendFileSync(logPath, chunk));
child.stdout.on("data", (chunk) => fs.appendFileSync(logPath, chunk));

child.on("exit", (code, signal) => {
  write(`Next.js dev server exited. code=${code ?? ""} signal=${signal ?? ""}`);
  process.exit(code ?? 1);
});

process.on("SIGTERM", () => child.kill("SIGTERM"));
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("uncaughtException", (error) => {
  write(`Wrapper error: ${error.stack || error.message}`);
  process.exit(1);
});
