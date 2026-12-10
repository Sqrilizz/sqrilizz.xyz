import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";

const url = process.env.PLAY_BUILD_URL;
const archive = ".cache/play-web.tar.gz";
const target = "public/play/game";

if (!url) {
  console.warn("[play] PLAY_BUILD_URL is not set, skipping web build download");
  process.exit(0);
}

if (!existsSync("public")) mkdirSync("public");
if (!existsSync(".cache")) mkdirSync(".cache");
if (!existsSync(target)) mkdirSync(target, { recursive: true });

console.log(`[play] downloading web build from ${url}`);
execFileSync("curl", ["-L", "--fail", "--retry", "3", "-o", archive, url], {
  stdio: "inherit",
});
execFileSync("tar", ["-xzf", archive, "-C", target], { stdio: "inherit" });
execFileSync("node", ["scripts/patch-play-loader.mjs", `${target}/index.html`], {
  stdio: "inherit",
});
console.log("[play] web build extracted");
