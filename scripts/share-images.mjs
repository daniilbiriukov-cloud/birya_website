// Pictures shown when a link to the site is shared: public/og/{en,sl,ru}.jpg, 1200 × 630.
// They are photographs of the real first screen, so run this again after changing the headline or the background:
//   npm run dev            (in one terminal)
//   npm run share:images   (in another)
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SITE = process.env.SITE ?? "http://localhost:3000";
const CHROME = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find((p) => p && existsSync(p));
if (!CHROME) throw new Error("Google Chrome not found. Set CHROME=/path/to/chrome.");

const PAGES = { en: "/", sl: "/sl", ru: "/ru" };
/** Only the logo, the headline and the sentence stay. */
const CSS = `
  .site-header nav, .site-header .justify-self-end, #main a, nextjs-portal { display: none !important; }
  .site-header { padding: 34px 50px 0 !important; }
  .site-header > div { display: block !important; max-width: none !important; padding: 0 !important; border: 0 !important; background: none !important; backdrop-filter: none !important; box-shadow: none !important; }
  #main section:first-child { height: 630px !important; min-height: 0 !important; }
  #main h1 { font-size: 108px !important; }
  #main h1 ~ p { font-size: 25px !important; max-width: 40em !important; margin-top: 38px !important; }
  #main h1 ~ div { display: none !important; }
`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), "share-"));
const chrome = spawn(CHROME, ["--headless=new", "--no-first-run", "--hide-scrollbars", `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank"], { stdio: "ignore" });
try {
  let port;
  for (let i = 0; i < 60 && !port; i++) {
    await sleep(200);
    if (existsSync(join(profile, "DevToolsActivePort"))) port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
  }
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    waiting.get(m.id)?.(m.result);
  };
  const send = (method, params = {}) => new Promise((r) => (waiting.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem("birya-theme","dark");sessionStorage.setItem("birya-loaded","1")` });
  mkdirSync("public/og", { recursive: true });
  for (const [lang, path] of Object.entries(PAGES)) {
    await send("Page.navigate", { url: SITE + path });
    await sleep(3000);
    await send("Runtime.evaluate", { expression: `document.head.append(Object.assign(document.createElement("style"),{textContent:${JSON.stringify(CSS)}}))` });
    await sleep(1200);
    const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 88 });
    writeFileSync(`public/og/${lang}.jpg`, Buffer.from(data, "base64"));
    console.log(`public/og/${lang}.jpg`);
  }
  ws.close();
} finally {
  chrome.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
