import { readFileSync, writeFileSync } from "node:fs";

const MARKER = "<!-- play-loader -->";

const STYLE = `
#status { background: #09090b !important; }
#status-splash { display: none !important; }
#play-loader {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #e4e4e7;
  text-align: center;
  padding: 0 24px;
}
#play-loader .title {
  font-size: 20px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: #fafafa;
}
#play-loader .note {
  font-size: 12px;
  color: #71717a;
  max-width: 420px;
  line-height: 1.6;
}
#status-progress {
  width: min(420px, 68vw);
  height: 3px;
  border: 0;
  border-radius: 2px;
  background: #27272a;
  appearance: none;
}
#status-progress::-webkit-progress-bar { background: #27272a; border-radius: 2px; }
#status-progress::-webkit-progress-value { background: #e4e4e7; border-radius: 2px; }
#status-progress::-moz-progress-bar { background: #e4e4e7; border-radius: 2px; }
`;

const MARKUP = `<div id="play-loader">
				<div class="title">Open Buckshot Roulette</div>
				<progress id="status-progress"></progress>
				<div class="note">Loading the game. About 216 MB, cached after the first visit.</div>
			</div>
			<div id="status-notice"></div>`;

const path = process.argv[2] || "public/play/game/index.html";
let html = readFileSync(path, "utf8");

if (html.includes(MARKER)) {
  console.log(`${path}: already patched`);
  process.exit(0);
}

if (!html.includes("</style>")) {
  throw new Error("style block not found");
}
html = html.replace("</style>", `${STYLE}\t\t</style>`);

const start = html.indexOf('<div id="status">');
const noticeEnd = html.indexOf("</div>", html.indexOf('<div id="status-notice">'));
if (start === -1 || noticeEnd === -1) {
  throw new Error("status block not found");
}
const end = noticeEnd + "</div>".length;

html = `${html.slice(0, start)}<div id="status">\n\t\t\t${MARKUP}\n\t\t</div>${MARKER}${html.slice(end)}`;

writeFileSync(path, html);
console.log(`${path}: patched`);
