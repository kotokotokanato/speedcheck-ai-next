import { spawn } from "node:child_process";
import { join } from "node:path";

const projectRoot = process.cwd();
const nextCli = join(projectRoot, "node_modules", "next", "dist", "bin", "next");
const playwrightCli = join(projectRoot, "node_modules", "@playwright", "test", "cli.js");
const serverOutput = [];

const server = spawn(
  process.execPath,
  [nextCli, "dev", "--hostname", "127.0.0.1", "--port", "3100"],
  {
    cwd: projectRoot,
    env: {
      ...process.env,
      SPEEDCHECK_E2E_BUILD: "enabled",
      NEXT_PUBLIC_SITE_URL: "https://speedcheck-ai.com",
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  },
);

for (const stream of [server.stdout, server.stderr]) {
  stream.on("data", (chunk) => {
    serverOutput.push(String(chunk));
    if (serverOutput.length > 100) serverOutput.shift();
  });
}

async function waitForServer() {
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`E2E server exited early.\n${serverOutput.join("")}`);
    }
    try {
      const response = await fetch("http://127.0.0.1:3100", { redirect: "manual" });
      if (response.status < 500) return;
    } catch {
      // The server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Timed out waiting for the E2E server.\n${serverOutput.join("")}`);
}

async function stopServer() {
  if (server.exitCode !== null) return;
  server.kill();
  await Promise.race([
    new Promise((resolve) => server.once("close", resolve)),
    new Promise((resolve) => setTimeout(resolve, 3_000)),
  ]);
  if (server.exitCode === null) server.kill("SIGKILL");
}

let exitCode = 1;
try {
  await waitForServer();
  const tests = spawn(process.execPath, [playwrightCli, "test", ...process.argv.slice(2)], {
    cwd: projectRoot,
    env: process.env,
    stdio: "inherit",
    windowsHide: true,
  });
  exitCode = await new Promise((resolve) => tests.once("close", (code) => resolve(code ?? 1)));
} finally {
  await stopServer();
}

process.exitCode = exitCode;
