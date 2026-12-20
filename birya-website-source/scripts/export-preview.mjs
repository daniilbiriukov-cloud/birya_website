// Static export (no server): builds the site without the /api/contact route
// into ./out — for static hosting or a quick preview. Without the API route,
// the contact form shows its honest "not sent — email us directly" state.
//
// The API folder is moved aside for the duration of the build and always restored.
import { renameSync, existsSync, rmSync } from "node:fs";
import { execSync } from "node:child_process";

const API = "src/app/api";
const STASH = ".api-stash";

if (existsSync(STASH)) throw new Error(`${STASH} exists — restore it to ${API} first.`);
rmSync("out", { recursive: true, force: true });
renameSync(API, STASH);
try {
  execSync("npx next build", { stdio: "inherit", env: { ...process.env, PREVIEW_EXPORT: "1" } });
  console.log("\nStatic export written to ./out");
} finally {
  renameSync(STASH, API);
  rmSync(".next", { recursive: true, force: true }); // next `npm run build` starts clean
}
