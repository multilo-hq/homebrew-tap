// Updates Casks/multilo.rb to the Mac release on Multilo's Stable channel, as
// published at https://www.multilo.com/api/multilo/downloads. Prints the new
// version, or nothing when the cask is already current. Never moves backwards,
// and never picks up a release whose rollout is halted.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const res = await fetch("https://www.multilo.com/api/multilo/downloads");
if (!res.ok) throw new Error(`downloads API ${res.status}`);
const { downloads } = await res.json();
const mac = downloads.find(
  (d) => d.platform === "macos" && d.channel === "stable" && !d.halted,
);
if (!mac) process.exit(0); // nothing safe to publish right now
if (!/^\d+\.\d+\.\d+$/.test(mac.version)) throw new Error(`odd version ${mac.version}`);
const sha = String(mac.sha256).toLowerCase();
if (!/^[0-9a-f]{64}$/.test(sha)) throw new Error("odd sha256");

const path = "Casks/multilo.rb";
const cask = readFileSync(path, "utf8");
const current = cask.match(/version "([^"]+)"/)[1];
const newer = (a, b) => {
  const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
};
if (!newer(mac.version, current)) process.exit(0);

// Never trust the listed hash alone: download the file and check it.
const url = `https://downloads.multilo.com/installers/macos/${mac.version}/Multilo-${mac.version}-mac-universal.dmg`;
const dmg = await fetch(url);
if (!dmg.ok) throw new Error(`${url} ${dmg.status}`);
const actual = createHash("sha256").update(Buffer.from(await dmg.arrayBuffer())).digest("hex");
if (actual !== sha) throw new Error(`sha256 mismatch for ${mac.version}`);

writeFileSync(
  path,
  cask
    .replace(/version "[^"]+"/, `version "${mac.version}"`)
    .replace(/sha256 "[^"]+"/, `sha256 "${sha}"`),
);
console.log(mac.version);
