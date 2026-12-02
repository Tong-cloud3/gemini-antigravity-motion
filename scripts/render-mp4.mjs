import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const projectRoot = process.cwd();
const workspaceRoot = resolve(projectRoot, "..", "..");
const cachedBrowser = resolve(
  workspaceRoot,
  ".remotion-browser",
  "chrome-headless-shell",
  "remotion-4.0.438",
  "win64",
  "chrome-headless-shell-win64",
  "chrome-headless-shell.exe"
);

mkdirSync(resolve(projectRoot, "out"), { recursive: true });

const cliPath = resolve(projectRoot, "node_modules", "@remotion", "cli", "remotion-cli.js");
const args = [
  cliPath,
  "render",
  "src/index.ts",
  "GeminiAntigravity",
  "out/gemini-antigravity-1080p.mp4",
  "--codec=h264",
  "--crf=18",
  "--concurrency=4",
];

const env = { ...process.env };
if (existsSync(cachedBrowser)) {
  args.push(`--browser-executable=${cachedBrowser}`);
  env.PUPPETEER_CACHE_DIR = env.PUPPETEER_CACHE_DIR || resolve(workspaceRoot, ".remotion-browser");
}

console.log("[render] Running:", process.execPath, args.join(" "));
const res = spawnSync(process.execPath, args, { stdio: "inherit", env });
process.exit(res.status ?? 1);
