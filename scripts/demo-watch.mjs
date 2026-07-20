import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const demoDir = resolve(root, "demo");
const distFile = resolve(root, "dist/mapme.js");
const children = [];

function shutdown(code = 0) {
  for (const child of children) {
    child.kill("SIGTERM");
  }
  process.exit(code);
}

function run(command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  children.push(child);
  child.on("exit", (exitCode) => {
    if (exitCode !== 0 && exitCode !== null) {
      shutdown(exitCode);
    }
  });

  return child;
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

run("npx", ["vite", "build", "--watch"], root);

function startDemoWhenReady() {
  if (existsSync(distFile)) {
    run("npm", ["run", "dev"], demoDir);
    return;
  }

  setTimeout(startDemoWhenReady, 100);
}

startDemoWhenReady();
