// Renders the deity artwork. `node scripts/art/render.mjs` makes every final image in public/art.
// `node scripts/art/render.mjs krishna --draft out.png` makes one quick picture for checking.
import { cpus } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { makeScene, render } from "./engine.mjs";
import { figures, lights } from "./figures.mjs";

if (!isMainThread) {
  const scene = makeScene(figures[workerData.id]());
  parentPort.on("message", ([from, to]) => parentPort.postMessage({ from, to, rows: render(scene, { ...workerData.view, from, to }) }));
} else {
  const { default: sharp } = await import("sharp");
  const args = process.argv.slice(2), draft = args.indexOf("--draft");
  const zoom = args.includes("--face");
  const ids = args.filter((name) => name in figures);
  const names = ids.length ? ids : Object.keys(figures);
  const scale = draft >= 0 ? (zoom ? 3 : 1.25) : 2.4;
  // The stage is 400 by 440 with 30 units of room on every side for haloes, tails and weapons.
  const view = { left: zoom ? 140 : 0, width: Math.round((zoom ? 180 : 460) * scale), height: Math.round((zoom ? 260 : 500) * scale), scale, smoothEdges: draft < 0, lights: draft >= 0 && !args.includes("--both") ? [lights.night] : [lights.night, lights.day] };
  const threads = Math.max(1, cpus().length - 4);

  const paint = (id) => new Promise((resolve, reject) => {
    const images = view.lights.map(() => Buffer.alloc(view.width * view.height * 4));
    const step = 16;
    let next = 0, done = 0;
    const workers = Array.from({ length: threads }, () => new Worker(new URL(import.meta.url), { workerData: { id, view } }));
    const feed = (worker) => { if (next < view.height) { worker.postMessage([next, Math.min(view.height, next + step)]); next += step; } };
    for (const worker of workers) {
      worker.on("error", reject);
      worker.on("message", ({ from, to, rows }) => {
        rows.forEach((bytes, i) => images[i].set(bytes, from * view.width * 4));
        done += to - from;
        if (done >= view.height) { workers.forEach((w) => w.terminate()); resolve(images); } else feed(worker);
      });
      feed(worker);
    }
  });
  const raw = { raw: { width: view.width, height: view.height, channels: 4 } };
  const sheet = [];
  for (const id of names) {
    const started = Date.now();
    const images = await paint(id);
    if (draft >= 0) for (const [i, image] of images.entries()) sheet.push(await sharp(image, raw).flatten({ background: i ? "#e9d9bd" : "#31464c" }).png().toBuffer());
    else await Promise.all(["night", "day"].map((mode, i) => sharp(images[i], raw).webp({ quality: 86, alphaQuality: 90, effort: 5 }).toFile(`public/art/${id}-${mode}.webp`)));
    console.log(id, ((Date.now() - started) / 1000).toFixed(1) + "s");
  }
  if (draft >= 0) {
    const across = Math.min(4, sheet.length), down = Math.ceil(sheet.length / across);
    await sharp({ create: { width: view.width * across, height: view.height * down, channels: 3, background: "#222" } })
      .composite(sheet.map((input, i) => ({ input, left: (i % across) * view.width, top: Math.floor(i / across) * view.height }))).png().toFile(args[draft + 1]);
  }
}
