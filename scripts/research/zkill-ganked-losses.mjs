#!/usr/bin/env node
// Fetch the most recent zKillboard losses labelled "ganked" for each hull type, one JSON file
// per hull. zKillboard's `ganked` label marks high-sec kills whose attackers were then killed by
// CONCORD in the same system (pods, wars, awox and kills under 1M ISK are excluded).
//
// Maintainer research input for scripts/research/build-target-catalog.ts. The app never calls
// zKillboard at runtime. The raw killmails contain character ids: keep them out of the repo.
//
// Usage:
//   node scripts/research/zkill-ganked-losses.mjs <outDir> <typeId> [typeId...] [--force]
// Example:
//   node scripts/research/zkill-ganked-losses.mjs ./zkill-losses 22548 17478 28710
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const USER_AGENT = "eve-safety-calculator/0.1 (data research)";
const args = process.argv.slice(2);
const force = args.includes("--force");
const [outDir, ...typeIds] = args.filter((a) => a !== "--force");

if (!outDir || typeIds.length === 0 || typeIds.some((id) => !/^\d+$/.test(id))) {
  console.error("Usage: node zkill-ganked-losses.mjs <outDir> <typeId> [typeId...] [--force]");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

async function fetchLosses(typeId) {
  const url = `https://zkillboard.com/api/losses/shipTypeID/${typeId}/label/ganked/`;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT, "Accept-Encoding": "gzip" } });
    if (res.ok) {
      const body = await res.json();
      if (Array.isArray(body)) return body;
    }
    await new Promise((resolve) => setTimeout(resolve, 3000 * (attempt + 1)));
  }
  return null;
}

let failures = 0;
for (const typeId of typeIds) {
  const file = join(outDir, `${typeId}.json`);
  if (existsSync(file) && !force) {
    console.log(`${typeId}: already fetched (use --force to refresh)`);
    continue;
  }
  const kills = await fetchLosses(typeId);
  if (!kills) {
    console.error(`${typeId}: failed`);
    failures += 1;
    continue;
  }
  const withItems = kills.filter((k) => Array.isArray(k?.victim?.items)).length;
  writeFileSync(file, JSON.stringify(kills));
  console.log(
    `${typeId}: ${kills.length} kills (${withItems} with fitted items), ` +
      `${kills.at(-1)?.killmail_time ?? "-"} .. ${kills[0]?.killmail_time ?? "-"}`,
  );
  // Be polite to zKillboard between hulls.
  await new Promise((resolve) => setTimeout(resolve, 1500));
}
process.exit(failures > 0 ? 1 : 0);
