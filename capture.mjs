// Renders lipi-video.html frame by frame at 4K and encodes with ffmpeg.
// Usage: node capture.mjs [--fps 30] [--from 0] [--to 68] [--out lipi-explainer-4k.mp4]
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";
import path from "node:path";

const argv = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : fallback;
};
const FPS = Number(arg("fps", 30));
const OUT = arg("out", "lipi-explainer.mp4");
const url = pathToFileURL(path.resolve("lipi-video.html")).href + "?capture=1";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "networkidle" });
await page.evaluate(() => window.ready);
const duration = await page.evaluate(() => window.DURATION);
const from = Number(arg("from", 0));
const to = Math.min(Number(arg("to", duration)), duration);
const frames = Math.round((to - from) * FPS);

const ff = spawn(
  "ffmpeg",
  [
    "-y",
    "-f",
    "image2pipe",
    "-framerate",
    String(FPS),
    "-c:v",
    "png",
    "-i",
    "-",
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-threads",
    "2",
    "-crf",
    "16",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    OUT,
  ],
  { stdio: ["pipe", "inherit", "inherit"] },
);

for (let i = 0; i < frames; i++) {
  const t = from + i / FPS;
  await page.evaluate((time) => window.render(time), t);
  const png = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  if (!ff.stdin.write(png)) await new Promise((resolve) => ff.stdin.once("drain", resolve));
  if (i % FPS === 0) process.stdout.write(`\r${t.toFixed(1)}s / ${to}s`);
}
ff.stdin.end();
await new Promise((resolve) => ff.on("close", resolve));
await browser.close();
console.log(`\nWrote ${OUT}`);
