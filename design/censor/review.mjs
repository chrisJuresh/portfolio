/* ============================================================================
   review.mjs — serve the review surface, and take the author's signature.

     node design/censor/review.mjs            # then open the URL it prints
     node design/censor/review.mjs --port 8791

   Node builtins only; nothing here is deployed (.vercelignore excludes design/).

   WHY A SERVER AND NOT A FILE:// PAGE
   ------------------------------------
   The review has to read roll.json, show each photograph from the vault, and
   write the confirmed list back. Under file:// the first is blocked by the
   origin rules and the third is impossible, so the page would end up as a
   copy-and-paste drawer like the tuners — which is the wrong shape for a
   safety list. A list that only becomes real when someone pastes it correctly
   is a list that can be pasted incorrectly.

   So: this serves design/censor/ on localhost, proxies the vault's own routes
   through the same origin, and writes design/censor/censored.json itself.

   THE THREE VAULT ROUTES IT FORWARDS
   -----------------------------------
     /d/<sha>.webp   the 1536px substrate — the preview panel. Eight times the
                     grid tile in each dimension, which is the whole point: the
                     judgement this ticket wants cannot be made from a thumbnail.
     /t/<sha>.webp   the grid thumbnail — the sheet you click on, and also
                     exactly what the clip shows, so choosing happens against
                     what the reader would actually see.
     /api/reveal     opens the original file in Explorer. The escape hatch for a
                     photograph 1536px cannot settle. Needs the vault's numeric
                     id, which the roll does not carry, so the sha is resolved
                     through one page of /api/photos at startup, asked for the
                     clip's own day, stacked, so covers and the photographs
                     behind them all arrive in it.

   The vault refuses any request whose Host header it does not recognise, so
   these are forwarded to 127.0.0.1 rather than rewritten onto this origin.
   ========================================================================== */

import http from "node:http";
import { createReadStream } from "node:fs";
import { readFile, writeFile, stat } from "node:fs/promises";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { PAGE } from "./capture-frame.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

function args(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) continue;
    const key = argv[i].slice(2);
    const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
    out[key] = val;
  }
  return out;
}
const opt = args(process.argv.slice(2));
const port = Number(opt.port || 8791);
const vault = opt.vault || "http://127.0.0.1:8770";

const ROLL = resolve(HERE, "roll.json");
const CONFIRMED = resolve(HERE, "censored.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

/* sha -> the vault's numeric id, for /api/reveal. Empty is not fatal: the
   reveal button reports that it cannot resolve and the review carries on with
   the substrate, which is the surface it is designed around anyway. */
const ids = new Map();
async function resolveIds() {
  try {
    const response = await fetch(`${vault}/api/photos${PAGE.slice(1)}&stack=on&limit=500`);
    const page = await response.json();
    for (const cover of page.photos ?? []) {
      for (const photo of cover.m ?? [cover]) ids.set(photo.s, photo.id);
    }
  } catch (error) {
    console.warn(`warning: could not resolve photo ids for reveal — ${error.message}`);
  }
}

function send(res, status, body, type = "text/plain; charset=utf-8") {
  res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
  res.end(body);
}

/* Serve out of design/censor/ and nowhere else. The path is normalised and then
   checked to still be under the folder, rather than checked for "..", which is
   the check that survives encodings nobody thought of. */
async function serveStatic(res, urlPath) {
  const rel = decodeURIComponent(urlPath === "/" ? "/review.html" : urlPath);
  const file = normalize(join(HERE, rel));
  if (file !== HERE && !file.startsWith(HERE + sep)) return send(res, 403, "forbidden");
  try {
    const info = await stat(file);
    if (!info.isFile()) return send(res, 404, "not found");
  } catch {
    return send(res, 404, "not found");
  }
  res.writeHead(200, {
    "content-type": MIME[extname(file).toLowerCase()] ?? "application/octet-stream",
    "cache-control": "no-store",
  });
  createReadStream(file).pipe(res);
}

async function proxyImage(res, urlPath) {
  try {
    const response = await fetch(vault + urlPath);
    if (!response.ok) return send(res, response.status, "vault said no");
    const body = Buffer.from(await response.arrayBuffer());
    res.writeHead(200, { "content-type": "image/webp", "cache-control": "no-store" });
    res.end(body);
  } catch (error) {
    send(res, 502, `vault unreachable — is the grid running on ${vault}? (${error.message})`);
  }
}

function readBody(req) {
  return new Promise((resolve_, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      /* The confirmed list for a 73-tile roll is a few kilobytes. A megabyte is
         far past any honest one and far short of anything worth streaming. */
      if (size > 1_000_000) {
        req.destroy();
        reject(new Error("body too large"));
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve_(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function reveal(req, res) {
  const sha = new URL(req.url, "http://localhost").searchParams.get("sha");
  const id = ids.get(sha);
  if (id === undefined) return send(res, 404, "no id for that hash");
  try {
    const response = await fetch(`${vault}/api/reveal`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    send(res, response.ok ? 200 : response.status, await response.text());
  } catch (error) {
    send(res, 502, error.message);
  }
}

/* The one write. It re-reads the roll from disk rather than trusting the page's
   copy, so what gets signed is the roll as committed and not whatever the tab
   was holding — a tab left open across a re-collect would otherwise sign the
   old one under the new one's name. */
async function confirm(req, res) {
  let submitted;
  try {
    submitted = JSON.parse(await readBody(req));
  } catch (error) {
    return send(res, 400, `unreadable: ${error.message}`);
  }
  const roll = JSON.parse(await readFile(ROLL, "utf8"));
  if (submitted.roll_digest !== roll.roll_digest) {
    return send(res, 409, "that review was made against a different roll — reload and start over");
  }

  /* The page sends the chosen ones, and an empty list is a valid answer rather
     than an unfinished one. There is no "every photograph was decided" gate any
     more: the sheet shows the whole roll at once, so looking at it is one act
     and not 73, and a gate counting keypresses would have measured typing. */
  const picked = new Set(submitted.censored ?? []);

  /* A hash the roll does not contain means the page and the file disagree about
     what is being reviewed, which the digest should already have caught. Refuse
     rather than drop it silently — a selector written for a tile that is not in
     the clip is a sign something is wrong, not something to tidy away. */
  const known = new Set(roll.tiles.map((tile) => tile.sha));
  const strays = [...picked].filter((sha) => !known.has(sha));
  if (strays.length) {
    const n = strays.length;
    return send(res, 400, `${n} chosen tile${n > 1 ? "s are" : " is"} not in the roll`);
  }

  /* Checked here as well as in the page, because the acceptance criterion is
     that the author confirmed the list — so a file that does not say who
     confirmed it is not the artefact, and the page is the one part of this a
     stale tab or a paused script can skip. */
  const by = (submitted.confirmed_by ?? "").trim();
  if (!by) return send(res, 400, "unsigned — the list records who confirmed it");

  const tiles = roll.tiles.map((tile) => ({
    sha: tile.sha,
    index: tile.index,
    censor: picked.has(tile.sha),
    selector: `img[src$="${tile.sha}.webp"]`,
  }));
  const censored = tiles.filter((tile) => tile.censor);

  await writeFile(
    CONFIRMED,
    JSON.stringify(
      {
        note:
          "The confirmed censored tile list. Every tile with censor:true is obscured in " +
          "the page before capture. Assembled by review.mjs from a pass over roll.json; " +
          "confirmed_by says whose. See README.md.",
        roll_digest: roll.roll_digest,
        viewport: roll.viewport,
        distance: roll.distance,
        confirmed_by: by,
        confirmed_at: submitted.confirmed_at,
        reviewed: tiles.length,
        censored: censored.length,
        selector_list: censored.map((tile) => tile.selector).join(",\n"),
        tiles,
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );

  console.log(`confirmed: ${censored.length} of ${tiles.length} censored — written ${CONFIRMED}`);
  send(res, 200, JSON.stringify({ censored: censored.length, reviewed: tiles.length }), MIME[".json"]);
}

const server = http.createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  try {
    if (req.method === "POST" && path === "/confirm") return await confirm(req, res);
    if (req.method === "POST" && path === "/reveal") return await reveal(req, res);
    if (req.method !== "GET") return send(res, 405, "method not allowed");
    if (/^\/[td]\/[0-9a-f]{64}\.webp$/.test(path)) return await proxyImage(res, path);
    return await serveStatic(res, path);
  } catch (error) {
    send(res, 500, error.stack ?? String(error));
  }
});

/* A review left running in another terminal is the likely cause, and the review
   is the one thing here that holds unsaved work — so this says so rather than
   throwing a listen stack, and above all does not suggest killing the process
   that may be holding a half-finished pass. */
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`error: something is already listening on 127.0.0.1:${port}.`);
    console.error("       if it is another review, use that tab — its decisions are only in the page");
    console.error(`       and are lost if it is closed. Otherwise: --port ${port + 1}`);
    process.exit(1);
  }
  throw error;
});

await resolveIds();
server.listen(port, "127.0.0.1", () => {
  console.log(`review surface   http://127.0.0.1:${port}/`);
  console.log(`vault            ${vault}  (${ids.size} hashes resolved for reveal)`);
  console.log(`writes           ${CONFIRMED}`);
});
