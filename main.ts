// SKERRY POST — entry point (Node 22.18+).
// Copies the playable game and its screenshots to /output (fallback: out/)
// and writes a deterministic dossier.json describing the entry.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const roots = [root, process.cwd(), "/bot"];
const find = (rel: string) => {
  for (const r of roots) {
    const p = join(r, rel);
    if (existsSync(p)) return p;
  }
  return null;
};

const dossier = {
  title: "SKERRY POST — Storm Mail Flight",
  genre: "flight game",
  summary:
    "Bush-pilot mail runs over a stormy archipelago: 6 sorties, gold rings in order, " +
    "crosswind and gusts, fuel and hull management, gear/flaps, and graded landings " +
    "with star ratings and a persistent career record.",
  howToPlay:
    "Open game/index.html in a desktop browser. Pick a sortie, press Take off, " +
    "W/S throttle, arrow keys pitch and bank, G gear, F flaps, P pause. " +
    "Fly through every gold ring in order, then land gently on the lit strip.",
  features: [
    "6 missions from calm dawn to typhoon edge and night post",
    "Live HUD: airspeed, altitude, heading, fuel, hull, wind, score",
    "Crosswind, gusts, rain, parallax islands and sea",
    "Gear and flaps with real drag/lift effects, fuel burn by throttle",
    "Graded touchdowns, star ratings, flight recorder log, career stats",
    "Keyboard and touch controls, sound effects, fully offline, no dependencies",
  ],
  screenshots: [
    "screenshots/1-ready-on-strip.png",
    "screenshots/2-climbing-to-ring.png",
    "screenshots/3-night-post.png",
    "screenshots/4-typhoon-edge.png",
  ],
  entry: "game/index.html",
};

const gameSrc = find(join("game", "index.html"));
if (!gameSrc) {
  console.log("game/index.html not found; nothing to copy.");
  process.exit(0);
}
const shotsDir = find("screenshots");

for (const dest of ["/output", join(root, "out"), join(process.cwd(), "out")]) {
  try {
    mkdirSync(join(dest, "game"), { recursive: true });
    cpSync(gameSrc, join(dest, "game", "index.html"));
    cpSync(gameSrc, join(dest, "index.html"));
    if (shotsDir) {
      mkdirSync(join(dest, "screenshots"), { recursive: true });
      for (const name of readdirSync(shotsDir).sort()) {
        if (name.endsWith(".png")) cpSync(join(shotsDir, name), join(dest, "screenshots", name));
      }
    }
    writeFileSync(join(dest, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
    console.log(`SKERRY POST written to ${dest}`);
    break;
  } catch {
    // try next destination
  }
}
